import { Request, Response, NextFunction } from "express";
import { prisma } from "@studio/database";
import { getBackendEnv } from "../config/env";

/**
 * Returns JWT_SECRET from centralized validated environment config.
 */
export function getJwtSecret(): string {
  return getBackendEnv().jwtSecret;
}

/**
 * Parses cookies from the Cookie header without external dependencies.
 */
export function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};

  const cookies: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

/**
 * Extracts a JWT from the HttpOnly admin_token cookie or Authorization Bearer header.
 */
export function extractToken(req: Request): string | null {
  const cookies = parseCookies(req);
  if (cookies.admin_token) {
    return cookies.admin_token;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    return token || null;
  }

  return null;
}

/**
 * Database-backed shared rate limiter for multi-instance deployments.
 */
export function createSharedRateLimiter(options: {
  prefix: string;
  windowMs: number;
  max: number;
  message: string;
}) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const key = `${options.prefix}:${ip}`;
    const now = new Date();
    const nextReset = new Date(now.getTime() + options.windowMs);

    try {
      const result = await prisma.$transaction(async (tx) => {
        const existing = await tx.rateLimitBucket.findUnique({ where: { key } });

        if (!existing || existing.resetAt <= now) {
          const updated = await tx.rateLimitBucket.upsert({
            where: { key },
            update: { count: 1, resetAt: nextReset },
            create: { key, count: 1, resetAt: nextReset },
          });
          return { limited: false, resetAt: updated.resetAt };
        }

        if (existing.count >= options.max) {
          return { limited: true, resetAt: existing.resetAt };
        }

        const updated = await tx.rateLimitBucket.update({
          where: { key },
          data: { count: { increment: 1 } },
        });
        return { limited: false, resetAt: updated.resetAt };
      });

      if (result.limited) {
        const retryAfter = Math.max(
          1,
          Math.ceil((result.resetAt.getTime() - now.getTime()) / 1000)
        );
        res.setHeader("Retry-After", String(retryAfter));
        res.status(429).json({ error: options.message });
        return;
      }

      next();
    } catch (err) {
      console.error("Rate limiter storage error:", err);
      res.status(503).json({
        error: "Service temporarily unavailable. Please try again shortly.",
      });
    }
  };
}

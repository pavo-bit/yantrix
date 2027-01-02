import type { Request, Response, NextFunction } from "express";
import { PROXY_SECRET } from "../config";

function getClientIp(req: Request): string {
  if (
    PROXY_SECRET &&
    req.headers["x-proxy-secret"] === PROXY_SECRET &&
    typeof req.headers["x-real-client-ip"] === "string" &&
    req.headers["x-real-client-ip"].trim()
  ) {
    return req.headers["x-real-client-ip"].trim();
  }
  return req.ip || "unknown";
}

/** Small in-memory limiter. For more than one server instance, move this to a shared store. */
export function rateLimit(
  max: number,
  windowMs: number,
  keySuffix?: (req: Request) => string
) {
  const hits = new Map<string, { count: number; reset: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const base = getClientIp(req);
    const suffix = keySuffix ? keySuffix(req) : "";
    const key = suffix ? `${base}:${suffix}` : base;

    let entry = hits.get(key);
    if (!entry || entry.reset < now) {
      if (hits.size > 10_000) hits.clear();
      entry = { count: 0, reset: now + windowMs };
      hits.set(key, entry);
    }
    if (++entry.count > max) {
      res.status(429).json({ error: "Too many requests. Please try again later." });
      return;
    }
    next();
  };
}

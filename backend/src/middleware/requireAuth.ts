import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

const ALLOWED_ADMIN_ROLES = new Set(["MASTER", "ADMIN"]);

export function parseCookies(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}

function extractToken(req: Request): string | null {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies.admin_token) return cookies.admin_token;

  const [scheme, bearer] = (req.headers.authorization || "").split(" ");
  if (scheme === "Bearer" && bearer) return bearer;

  return null;
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = extractToken(req);

  if (!token) {
    res.status(401).json({ error: "Unauthorized - Missing Token" });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    if (!decoded || !ALLOWED_ADMIN_ROLES.has(decoded.role)) {
      res.status(403).json({ error: "Forbidden - Admin role required" });
      return;
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized - Invalid or Expired Token" });
  }
};

/** CSRF double-submit cookie check for state-changing admin requests. */
export const requireCsrf = (req: Request, res: Response, next: NextFunction) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    next();
    return;
  }
  const cookies = parseCookies(req.headers.cookie);
  const headerToken = req.headers["x-csrf-token"];
  if (!cookies.csrf_token || typeof headerToken !== "string" || headerToken !== cookies.csrf_token) {
    res.status(403).json({ error: "Forbidden - Invalid CSRF token" });
    return;
  }
  next();
};

/** True only when the request carries a valid, unexpired admin token. */
export const hasValidToken = (req: Request) => {
  const token = extractToken(req);
  if (!token) return false;
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    return Boolean(decoded && ALLOWED_ADMIN_ROLES.has(decoded.role));
  } catch {
    return false;
  }
};

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "@studio/database";
import { extractToken, getJwtSecret } from "../utils/security";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  role: string;
  active: boolean;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedAdmin;
}

interface TokenPayload {
  id?: string;
  email?: string;
  role?: string;
}

export async function verifyAdminFromRequest(
  req: Request
): Promise<AuthenticatedAdmin | null> {
  const token = extractToken(req);
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as TokenPayload;
    if (!decoded?.id) return null;

    const admin = await prisma.admin.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: true, active: true },
    });

    if (!admin || !admin.active) {
      return null;
    }

    return admin;
  } catch {
    return null;
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const admin = await verifyAdminFromRequest(req);
    if (!admin) {
      res.status(401).json({ error: "Unauthorized - Valid active session required" });
      return;
    }

    req.user = admin;
    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err);
    res.status(401).json({ error: "Unauthorized - Invalid or Expired Token" });
  }
};

export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: "Forbidden - Insufficient role permissions",
      });
      return;
    }

    next();
  };
};

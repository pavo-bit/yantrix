import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { extractToken, getJwtSecret } from "../utils/security";

export interface AuthRequest extends Request {
  user?: string | jwt.JwtPayload;
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const token = extractToken(req);
    if (!token) {
      res.status(401).json({ error: "Unauthorized - No Token Provided" });
      return;
    }

    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err);
    res.status(401).json({ error: "Unauthorized - Invalid or Expired Token" });
  }
};

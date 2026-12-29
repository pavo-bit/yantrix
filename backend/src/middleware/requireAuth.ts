import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config";

export interface AuthRequest extends Request {
  user?: any;
}

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
       res.status(401).json({ error: "Unauthorized - No Token Provided" });
       return;
    }

    const token = authHeader.split(" ")[1];
    
    // Explicit undefined check for TypeScript safety
    if (!token) {
        res.status(401).json({ error: "Unauthorized - Malformed Token" });
        return;
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Attach the decoded payload (id, email, role) to the request
    
    next();
  } catch (err) {
    console.error("Auth Middleware Error:", err);
    res.status(401).json({ error: "Unauthorized - Invalid or Expired Token" });
  }
};

/** True only when the request carries a valid, unexpired token. */
export const hasValidToken = (req: Request) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) return false;
  try {
    jwt.verify(token, JWT_SECRET);
    return true;
  } catch {
    return false;
  }
};

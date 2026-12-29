import { Request, Response } from "express";
import { prisma } from "@studio/database";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getBackendEnv } from "../../../config/env";
import { getJwtSecret } from "../../../utils/security";
import { AuthRequest } from "../../../middleware/requireAuth";

function getCookieOptions() {
  const env = getBackendEnv();
  return {
    httpOnly: true,
    secure: env.isProduction || env.cookieSameSite === "none",
    sameSite: env.cookieSameSite,
    path: "/",
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  };
}

export const loginAdmin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const admin = await prisma.admin.findUnique({
      where: { email: normalizedEmail },
    });

    if (!admin) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    if (!admin.active) {
      res.status(403).json({ error: "Account is disabled" });
      return;
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: admin.role },
      getJwtSecret(),
      { expiresIn: "1d" }
    );

    res.cookie("admin_token", token, {
      ...getCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({
      admin: {
        id: admin.id,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const logoutAdmin = (_req: Request, res: Response) => {
  res.clearCookie("admin_token", getCookieOptions());
  res.status(200).json({ ok: true });
};

export const getMe = async (req: AuthRequest, res: Response) => {
  res.json({ admin: req.user });
};

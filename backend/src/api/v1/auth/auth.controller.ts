import { Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { prisma } from "@studio/database";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { IS_PROD, JWT_SECRET } from "../../../config";
import type { AuthRequest } from "../../../middleware/requireAuth";

export const loginAdmin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const admin = await prisma.admin.findUnique({
      where: { email },
    });

    if (!admin) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: admin.role },
      JWT_SECRET,
      { expiresIn: "1d" }
    );
    const csrfToken = randomBytes(24).toString("hex");

    const baseCookie = {
      sameSite: "lax" as const,
      secure: IS_PROD,
      path: "/",
      maxAge: 24 * 60 * 60 * 1000,
    };

    res.cookie("admin_token", token, { ...baseCookie, httpOnly: true });
    res.cookie("csrf_token", csrfToken, { ...baseCookie, httpOnly: false });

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

export const logoutAdmin = async (_req: Request, res: Response) => {
  res.clearCookie("admin_token", { path: "/" });
  res.clearCookie("csrf_token", { path: "/" });
  res.json({ ok: true });
};

export const getMe = async (req: AuthRequest, res: Response) => {
  res.json({ admin: req.user });
};

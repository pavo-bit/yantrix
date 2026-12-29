import { Router } from "express";
import { loginAdmin, logoutAdmin, getMe } from "./auth.controller";
import { requireAuth } from "../../../middleware/requireAuth";
import { createSharedRateLimiter } from "../../../utils/security";

const router = Router();

const loginRateLimiter = createSharedRateLimiter({
  prefix: "login",
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many login attempts. Please try again later.",
});

router.post("/login", loginRateLimiter, loginAdmin);
router.post("/logout", logoutAdmin);
router.get("/me", requireAuth, getMe);

export default router;

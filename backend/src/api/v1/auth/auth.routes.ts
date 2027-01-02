import { Router } from "express";
import { loginAdmin, logoutAdmin, getMe } from "./auth.controller";
import { rateLimit } from "../../../middleware/rateLimit";
import { requireAuth, requireCsrf } from "../../../middleware/requireAuth";

const router = Router();

router.post(
  "/login",
  rateLimit(10, 15 * 60_000, (req) =>
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : ""
  ),
  loginAdmin
);
router.post("/logout", requireCsrf, logoutAdmin);
router.get("/me", requireAuth, getMe);

export default router;

import { Router } from "express";
import { loginAdmin, getMe } from "./auth.controller";
import { rateLimit } from "../../../middleware/rateLimit";
import { requireAuth } from "../../../middleware/requireAuth";

const router = Router();

router.post("/login", rateLimit(10, 15 * 60_000), loginAdmin);
router.get("/me", requireAuth, getMe);

export default router;

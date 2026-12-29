import { Router } from "express";
import { loginAdmin, getMe } from "./auth.controller";
import { requireAuth } from "../../../middleware/requireAuth";

const router = Router();

router.post("/login", loginAdmin);
router.get("/me", requireAuth, getMe);

export default router;

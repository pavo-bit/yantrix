import { Router } from "express";
import { createInquiry, getInquiries } from "./inquiries.controller";
import { requireAuth } from "../../../middleware/requireAuth";

const router = Router();

router.post("/", createInquiry);
router.get("/", requireAuth, getInquiries); // Protected!

export default router;

import { Router } from "express";
import { createInquiry, getInquiries } from "./inquiries.controller";
import { rateLimit } from "../../../middleware/rateLimit";
import { requireAuth } from "../../../middleware/requireAuth";

const router = Router();

router.post("/", rateLimit(5, 10 * 60_000), createInquiry);
router.get("/", requireAuth, getInquiries); // Protected!

export default router;

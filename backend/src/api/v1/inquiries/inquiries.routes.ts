import { Router } from "express";
import { createInquiry, getInquiries } from "./inquiries.controller";
import { requireAuth } from "../../../middleware/requireAuth";
import { createRateLimiter } from "../../../utils/security";

const router = Router();

const inquiryRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many enquiry submissions. Please try again later.",
});

router.post("/", inquiryRateLimiter, createInquiry);
router.get("/", requireAuth, getInquiries); // Protected!

export default router;

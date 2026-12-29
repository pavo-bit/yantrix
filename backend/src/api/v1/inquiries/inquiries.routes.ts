import { Router } from "express";
import {
  createInquiry,
  getInquiries,
  retryInquiryNotification,
} from "./inquiries.controller";
import { requireAuth, requireRole } from "../../../middleware/requireAuth";
import { createSharedRateLimiter } from "../../../utils/security";

const router = Router();

const inquiryRateLimiter = createSharedRateLimiter({
  prefix: "inquiry",
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many enquiry submissions. Please try again later.",
});

router.post("/", inquiryRateLimiter, createInquiry);
router.get("/", requireAuth, requireRole("MASTER", "EDITOR", "VIEWER"), getInquiries);
router.post(
  "/:id/retry-notification",
  requireAuth,
  requireRole("MASTER", "EDITOR"),
  retryInquiryNotification
);

export default router;

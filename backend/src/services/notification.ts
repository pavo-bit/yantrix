import { prisma } from "@studio/database";
import { getBackendEnv } from "../config/env";

export interface NotificationResult {
  status: "SENT" | "FAILED" | "PENDING";
  attempts: number;
  error?: string;
}

const RETRY_DELAYS_MS = [200, 600];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function deliverInquiryNotification(inquiry: {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  notes: string | null;
  budget: string;
  services: string;
  timeline: string;
}): Promise<NotificationResult> {
  const env = getBackendEnv();

  if (!env.resendApiKey || !env.enquiryToEmail) {
    // Email provider not configured; keep status PENDING without faking SENT
    return { status: "PENDING", attempts: 0 };
  }

  const maxAttempts = RETRY_DELAYS_MS.length + 1;
  let lastError = "";

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.enquiryFromEmail || "Yantrix <noreply@yantrix.in>",
          to: [env.enquiryToEmail],
          reply_to: inquiry.email,
          subject: `New Yantrix Enquiry — ${inquiry.name}`,
          text: [
            `Name: ${inquiry.name}`,
            `Email: ${inquiry.email}`,
            `Phone: ${inquiry.phone || "Not provided"}`,
            `Company: ${inquiry.company || "Not provided"}`,
            `Services: ${inquiry.services}`,
            `Budget: ${inquiry.budget}`,
            `Timeline: ${inquiry.timeline}`,
            "",
            "Notes:",
            inquiry.notes || "None",
          ].join("\n"),
        }),
      });

      if (response.ok) {
        await prisma.inquiry.update({
          where: { id: inquiry.id },
          data: {
            notificationStatus: "SENT",
            notificationAttempts: { increment: attempt },
            notificationError: null,
            lastAttemptAt: new Date(),
          },
        });
        return { status: "SENT", attempts: attempt };
      }

      const bodyText = await response.text().catch(() => "");
      lastError = `HTTP ${response.status}: ${bodyText.slice(0, 200)}`;

      // Do not retry 4xx client errors (bad API key, invalid recipient)
      if (response.status >= 400 && response.status < 500) {
        break;
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error";
    }

    if (attempt < maxAttempts) {
      await sleep(RETRY_DELAYS_MS[attempt - 1] ?? 500);
    }
  }

  await prisma.inquiry.update({
    where: { id: inquiry.id },
    data: {
      notificationStatus: "FAILED",
      notificationAttempts: { increment: maxAttempts },
      notificationError: lastError.slice(0, 500),
      lastAttemptAt: new Date(),
    },
  });

  return { status: "FAILED", attempts: maxAttempts, error: lastError };
}

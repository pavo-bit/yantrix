import { NextRequest, NextResponse } from "next/server";
import { validateEnquiryPayload } from "@/features/enquiry/schema";
import { siteConfig } from "@/content/site";

// Simple in-memory fixed-window rate limiter per IP
const rateMap = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 8;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  if (entry.count >= MAX_REQUESTS) {
    return true;
  }

  entry.count += 1;
  return false;
}

async function sendAlertEmail(payload: {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  budget: string;
  timeline: string;
  notes: string;
}) {
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.ENQUIRY_TO_EMAIL || siteConfig.email;

  if (!resendKey) {
    console.info("[Yantrix Enquiry Alert]", {
      to: toEmail,
      from: payload.email,
      name: payload.name,
      service: payload.service,
      budget: payload.budget,
      timeline: payload.timeline,
    });
    return;
  }

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM_EMAIL || "Yantrix <onboarding@resend.dev>",
      to: [toEmail],
      reply_to: payload.email,
      subject: `New Yantrix Enquiry: ${payload.service.toUpperCase()} — ${payload.name}`,
      text: [
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Phone: ${payload.phone || "Not provided"}`,
        `Company: ${payload.company || "Not provided"}`,
        `Service: ${payload.service}`,
        `Budget: ${payload.budget}`,
        `Timeline: ${payload.timeline}`,
        "",
        "Notes:",
        payload.notes || "None",
      ].join("\n"),
    }),
  });
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many enquiries submitted. Please try again in 15 minutes." },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Honeypot check: silently accept to avoid tipping off bots
  if (
    rawBody &&
    typeof rawBody === "object" &&
    typeof (rawBody as Record<string, unknown>).website === "string" &&
    ((rawBody as Record<string, unknown>).website as string).trim().length > 0
  ) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const { data, fieldErrors } = validateEnquiryPayload(rawBody);
  if (fieldErrors || !data) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    // Store in database if backend API is configured, or handle via Next.js server alert
    const backendUrl = process.env.BACKEND_API_URL;
    if (backendUrl) {
      const storeRes = await fetch(`${backendUrl}/api/v1/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          budget: data.budget,
          services: JSON.stringify({
            service: data.service,
            company: data.company,
            phone: data.phone,
            notes: data.notes,
          }),
          timeline: data.timeline,
        }),
      });
      if (!storeRes.ok) {
        console.error("Failed to persist inquiry to backend:", storeRes.status);
      }
    }

    await sendAlertEmail(data);

    return NextResponse.json(
      {
        ok: true,
        replyTime: siteConfig.replyTime,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Enquiry submission failed:", err);
    return NextResponse.json(
      { error: "Unable to send your enquiry right now. Please try WhatsApp or email." },
      { status: 500 }
    );
  }
}

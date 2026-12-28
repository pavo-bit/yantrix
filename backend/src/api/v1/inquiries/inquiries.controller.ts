import { Request, Response } from "express";
import { prisma } from "@studio/database";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ValidatedInquiry {
  name: string;
  email: string;
  budget: string;
  services: string;
  timeline: string;
}

function validateInquiryBody(body: unknown): { data?: ValidatedInquiry; error?: string } {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body" };
  }

  const { name, email, budget, services, timeline } = body as Record<string, unknown>;

  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120) {
    return { error: "Name must be between 2 and 120 characters" };
  }

  if (
    typeof email !== "string" ||
    email.trim().length > 254 ||
    !EMAIL_REGEX.test(email.trim())
  ) {
    return { error: "A valid email address is required" };
  }

  if (typeof budget !== "string" || budget.trim().length < 1 || budget.trim().length > 80) {
    return { error: "Budget is required and must be under 80 characters" };
  }

  const normalizedServices = Array.isArray(services)
    ? JSON.stringify(services.map((s) => String(s).trim()).filter(Boolean))
    : typeof services === "string"
      ? services.trim()
      : "";

  if (normalizedServices.length < 1 || normalizedServices.length > 500) {
    return { error: "Services selection is required" };
  }

  if (typeof timeline !== "string" || timeline.trim().length < 1 || timeline.trim().length > 80) {
    return { error: "Timeline is required and must be under 80 characters" };
  }

  return {
    data: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      budget: budget.trim(),
      services: normalizedServices,
      timeline: timeline.trim(),
    },
  };
}

export const createInquiry = async (req: Request, res: Response) => {
  try {
    const { data, error } = validateInquiryBody(req.body);
    if (error || !data) {
      res.status(400).json({ error: error || "Invalid inquiry input" });
      return;
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        name: data.name,
        email: data.email,
        budget: data.budget,
        services: data.services,
        timeline: data.timeline,
        status: "PENDING",
      },
    });

    console.log(`[EMAIL SIMULATION] Inquiry received from ${data.name}.`);

    res.status(201).json(inquiry);
  } catch (error) {
    console.error("Error creating inquiry:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const getInquiries = async (_req: Request, res: Response) => {
  try {
    const inquiries = await prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(inquiries);
  } catch (error) {
    console.error("Error fetching inquiries:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

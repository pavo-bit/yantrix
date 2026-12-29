import { Request, Response } from "express";
import { prisma } from "@studio/database";
import { deliverInquiryNotification } from "../../../services/notification";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ValidatedInquiry {
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  notes: string | null;
  budget: string;
  services: string;
  timeline: string;
}

function validateInquiryBody(body: unknown): {
  data?: ValidatedInquiry;
  error?: string;
} {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body" };
  }

  const { name, email, phone, company, notes, budget, services, timeline } =
    body as Record<string, unknown>;

  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 120
  ) {
    return { error: "Name must be between 2 and 120 characters" };
  }

  if (
    typeof email !== "string" ||
    email.trim().length > 254 ||
    !EMAIL_REGEX.test(email.trim())
  ) {
    return { error: "A valid email address is required" };
  }

  if (
    typeof budget !== "string" ||
    budget.trim().length < 1 ||
    budget.trim().length > 80
  ) {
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

  if (
    typeof timeline !== "string" ||
    timeline.trim().length < 1 ||
    timeline.trim().length > 80
  ) {
    return { error: "Timeline is required and must be under 80 characters" };
  }

  const cleanPhone =
    typeof phone === "string" && phone.trim() ? phone.trim().slice(0, 30) : null;
  const cleanCompany =
    typeof company === "string" && company.trim()
      ? company.trim().slice(0, 120)
      : null;
  const cleanNotes =
    typeof notes === "string" && notes.trim()
      ? notes.trim().slice(0, 2000)
      : null;

  return {
    data: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: cleanPhone,
      company: cleanCompany,
      notes: cleanNotes,
      budget: budget.trim(),
      services: normalizedServices,
      timeline: timeline.trim(),
    },
  };
}

export const createInquiry = async (req: Request, res: Response) => {
  const { data, error } = validateInquiryBody(req.body);
  if (error || !data) {
    res.status(400).json({ error: error || "Invalid inquiry input" });
    return;
  }

  let inquiry;
  try {
    inquiry = await prisma.inquiry.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        notes: data.notes,
        budget: data.budget,
        services: data.services,
        timeline: data.timeline,
        status: "PENDING",
        notificationStatus: "PENDING",
      },
    });
  } catch (dbError) {
    console.error("Database failure while persisting inquiry:", dbError);
    res.status(503).json({
      error: "Unable to save your enquiry right now. Please try again shortly.",
    });
    return;
  }

  const notification = await deliverInquiryNotification(inquiry);

  res.status(201).json({
    id: inquiry.id,
    status: inquiry.status,
    notificationStatus: notification.status,
    createdAt: inquiry.createdAt,
  });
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

export const retryInquiryNotification = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const inquiry = await prisma.inquiry.findUnique({ where: { id } });
    if (!inquiry) {
      res.status(404).json({ error: "Inquiry not found" });
      return;
    }

    const result = await deliverInquiryNotification(inquiry);
    res.json({ id: inquiry.id, ...result });
  } catch (error) {
    console.error("Error retrying inquiry notification:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

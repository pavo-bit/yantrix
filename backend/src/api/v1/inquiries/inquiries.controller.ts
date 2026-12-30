import { Request, Response } from "express";
import { prisma } from "@studio/database";

const REQUIRED_LIMITS = { name: 100, phone: 24, services: 500 } as const;
const OPTIONAL_LIMITS = { email: 254, company: 120, budget: 40, timeline: 100, message: 1500 } as const;

export const createInquiry = async (req: Request, res: Response) => {
  try {
    // Hidden spam trap: bots that fill the honeypot field get silently accepted without saving
    if (typeof req.body?.website === "string" && req.body.website.trim().length > 0) {
      res.status(201).json({ id: "accepted" });
      return;
    }

    const name = req.body?.name;
    const phone = req.body?.phone;
    const services = req.body?.services;

    for (const [field, val] of [
      ["name", name],
      ["phone", phone],
      ["services", services],
    ] as const) {
      if (typeof val !== "string" || !val.trim()) {
        res.status(400).json({ error: `Missing required field: ${field}` });
        return;
      }
      if (val.length > REQUIRED_LIMITS[field]) {
        res.status(400).json({ error: `${field} is too long` });
        return;
      }
    }

    const cleanPhone = (phone as string).trim();
    if (!/^[+\d\s()-]{7,24}$/.test(cleanPhone)) {
      res.status(400).json({ error: "Please enter a valid phone number" });
      return;
    }

    const optional: Partial<Record<keyof typeof OPTIONAL_LIMITS, string>> = {};
    for (const [field, limit] of Object.entries(OPTIONAL_LIMITS) as [keyof typeof OPTIONAL_LIMITS, number][]) {
      const raw = req.body?.[field];
      if (raw !== undefined && raw !== null && raw !== "") {
        if (typeof raw !== "string") {
          res.status(400).json({ error: `Invalid value for ${field}` });
          return;
        }
        if (raw.length > limit) {
          res.status(400).json({ error: `${field} is too long` });
          return;
        }
        optional[field] = raw.trim();
      }
    }

    if (optional.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(optional.email)) {
      res.status(400).json({ error: "Please enter a valid email address" });
      return;
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        name: (name as string).trim(),
        phone: cleanPhone,
        services: (services as string).trim(),
        email: optional.email ?? null,
        company: optional.company ?? null,
        budget: optional.budget || "Not sure",
        timeline: optional.timeline || "Flexible",
        message: optional.message ?? null,
        status: "PENDING",
      },
    });

    console.log(`New inquiry received: ${inquiry.id} (${inquiry.services})`);
    if (inquiry.email) {
      console.log(`Acknowledgement queued for: ${inquiry.email}`);
    }

    res.status(201).json({ id: inquiry.id });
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

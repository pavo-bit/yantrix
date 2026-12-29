import { Request, Response } from "express";
import { prisma } from "@studio/database";

const LIMITS = { name: 100, email: 254, budget: 30, services: 500, timeline: 100 } as const;
type Field = keyof typeof LIMITS;

export const createInquiry = async (req: Request, res: Response) => {
  try {
    const data = {} as Record<Field, string>;
    for (const field of Object.keys(LIMITS) as Field[]) {
      const value = req.body?.[field];
      if (typeof value !== "string" || !value.trim()) {
        res.status(400).json({ error: `Missing required field: ${field}` });
        return;
      }
      if (value.length > LIMITS[field]) {
        res.status(400).json({ error: `${field} is too long` });
        return;
      }
      data[field] = value.trim();
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      res.status(400).json({ error: "Please enter a valid email address" });
      return;
    }

    const inquiry = await prisma.inquiry.create({ data: { ...data, status: "PENDING" } });

    // TODO: send a real notification email. Until then, new leads only appear in the admin panel.
    console.log(`New inquiry received: ${inquiry.id}`);

    res.status(201).json({ id: inquiry.id });
  } catch (error) {
    console.error("Error creating inquiry:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const getInquiries = async (req: Request, res: Response) => {
  try {
    const inquiries = await prisma.inquiry.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(inquiries);
  } catch (error) {
    console.error("Error fetching inquiries:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

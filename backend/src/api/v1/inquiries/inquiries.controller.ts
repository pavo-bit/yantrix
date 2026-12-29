import { Request, Response } from "express";
import { prisma } from "@studio/database";

export const createInquiry = async (req: Request, res: Response) => {
  try {
    const { name, email, budget, services, timeline } = req.body;

    if (!name || !email || !budget || !services || !timeline) {
       res.status(400).json({ error: "Missing required fields" });
       return;
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        name,
        email,
        budget,
        services, // Can be stored as JSON string
        timeline,
        status: "PENDING"
      }
    });
    
    // Simulate automated confirmation email
    console.log(`[EMAIL SIMULATION] Inquiry received from ${name}. Automated response sent to ${email}.`);

    res.status(201).json(inquiry);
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

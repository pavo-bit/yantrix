import { Request, Response } from "express";
import { prisma } from "@studio/database";

export const getCapabilities = async (req: Request, res: Response) => {
  try {
    const nodes = await prisma.capabilityNode.findMany();
    const edges = await prisma.capabilityEdge.findMany();
    
    res.json({ nodes, edges });
  } catch (error) {
    console.error("Error fetching capabilities:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const updateNode = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { label, domain, color, size } = req.body;
    
    const node = await prisma.capabilityNode.update({
      where: { id: id as string },
      data: { label, domain, color, size: parseInt(size) }
    });
    res.json(node);
  } catch (error) {
    console.error("Error updating node:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const createNode = async (req: Request, res: Response) => {
  try {
    const { label, domain, color, size } = req.body;
    const node = await prisma.capabilityNode.create({
      data: { label, domain, color, size: parseInt(size) || 1 }
    });
    res.json(node);
  } catch (error) {
    console.error("Error creating node:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const deleteNode = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.capabilityNode.delete({ where: { id: id as string } });
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting node:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

import { Request, Response } from "express";
import { prisma } from "@studio/database";

function parseNode(body: any) {
  const { label, domain, color = "#cfd6e3", size = 1 } = body ?? {};
  const n = Number(size);
  if (typeof label !== "string" || !label.trim() || typeof domain !== "string" || !domain.trim()) return null;
  if (typeof color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(color)) return null;
  if (!Number.isInteger(n) || n < 1 || n > 5) return null;
  return { label: label.trim(), domain: domain.trim(), color, size: n };
}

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
    const data = parseNode(req.body);
    if (!data) {
      res.status(400).json({ error: "Label, domain, a hex colour and a size from 1 to 5 are required" });
      return;
    }

    const node = await prisma.capabilityNode.update({ where: { id: id as string }, data });
    res.json(node);
  } catch (error) {
    console.error("Error updating node:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const createNode = async (req: Request, res: Response) => {
  try {
    const data = parseNode(req.body);
    if (!data) {
      res.status(400).json({ error: "Label, domain, a hex colour and a size from 1 to 5 are required" });
      return;
    }
    const node = await prisma.capabilityNode.create({ data });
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

import { Request, Response } from "express";
import { prisma } from "@studio/database";

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

function validateNodeBody(body: unknown): {
  data?: {
    label: string;
    domain: string;
    description: string | null;
    color: string;
    size: number;
  };
  error?: string;
} {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body" };
  }
  const raw = body as Record<string, unknown>;

  const label = typeof raw.label === "string" ? raw.label.trim() : "";
  const domain = typeof raw.domain === "string" ? raw.domain.trim() : "";
  const description =
    typeof raw.description === "string" && raw.description.trim()
      ? raw.description.trim().slice(0, 500)
      : null;
  const color =
    typeof raw.color === "string" && raw.color.trim()
      ? raw.color.trim()
      : "#C5CBD3";
  const size = Number(raw.size ?? 2);

  if (label.length < 1 || label.length > 60) {
    return { error: "Node label must be between 1 and 60 characters" };
  }
  if (domain.length < 1 || domain.length > 60) {
    return { error: "Node domain must be between 1 and 60 characters" };
  }
  if (!HEX_COLOR_REGEX.test(color)) {
    return { error: "Color must be a 6-digit hex value (e.g. #C5CBD3)" };
  }
  if (!Number.isInteger(size) || size < 1 || size > 10) {
    return { error: "Size must be an integer between 1 and 10" };
  }

  return { data: { label, domain, description, color, size } };
}

function validateEdgeBody(body: unknown): {
  data?: { sourceId: string; targetId: string; weight: number };
  error?: string;
} {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body" };
  }
  const raw = body as Record<string, unknown>;
  const sourceId = typeof raw.sourceId === "string" ? raw.sourceId.trim() : "";
  const targetId = typeof raw.targetId === "string" ? raw.targetId.trim() : "";
  const weight = Number(raw.weight ?? 1);

  if (!sourceId || !targetId) {
    return { error: "Both sourceId and targetId are required" };
  }
  if (sourceId === targetId) {
    return { error: "Self-loop edges are not allowed" };
  }
  if (!Number.isInteger(weight) || weight < 1 || weight > 10) {
    return { error: "Weight must be an integer between 1 and 10" };
  }

  return { data: { sourceId, targetId, weight } };
}

export const getCapabilities = async (_req: Request, res: Response) => {
  try {
    const [nodes, edges] = await Promise.all([
      prisma.capabilityNode.findMany({ orderBy: { label: "asc" } }),
      prisma.capabilityEdge.findMany(),
    ]);

    res.json({ nodes, edges });
  } catch (error) {
    console.error("Error fetching capabilities:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const createNode = async (req: Request, res: Response) => {
  try {
    const { data, error } = validateNodeBody(req.body);
    if (error || !data) {
      res.status(400).json({ error: error || "Invalid node payload" });
      return;
    }

    const existing = await prisma.capabilityNode.findUnique({
      where: { label: data.label },
      select: { id: true },
    });
    if (existing) {
      res.status(409).json({ error: "A node with this label already exists" });
      return;
    }

    const node = await prisma.capabilityNode.create({ data });
    res.status(201).json(node);
  } catch (error) {
    console.error("Error creating node:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const updateNode = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { data, error } = validateNodeBody(req.body);
    if (error || !data) {
      res.status(400).json({ error: error || "Invalid node payload" });
      return;
    }

    const existing = await prisma.capabilityNode.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Node not found" });
      return;
    }

    if (data.label !== existing.label) {
      const conflict = await prisma.capabilityNode.findUnique({
        where: { label: data.label },
        select: { id: true },
      });
      if (conflict) {
        res.status(409).json({ error: "Another node already uses this label" });
        return;
      }
    }

    const node = await prisma.capabilityNode.update({
      where: { id },
      data,
    });
    res.json(node);
  } catch (error) {
    console.error("Error updating node:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const deleteNode = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const existing = await prisma.capabilityNode.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Node not found" });
      return;
    }

    await prisma.capabilityNode.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error) {
    console.error("Error deleting node:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const createEdge = async (req: Request, res: Response) => {
  try {
    const { data, error } = validateEdgeBody(req.body);
    if (error || !data) {
      res.status(400).json({ error: error || "Invalid edge payload" });
      return;
    }

    const [source, target] = await Promise.all([
      prisma.capabilityNode.findUnique({ where: { id: data.sourceId } }),
      prisma.capabilityNode.findUnique({ where: { id: data.targetId } }),
    ]);

    if (!source || !target) {
      res.status(404).json({ error: "Both source and target nodes must exist" });
      return;
    }

    const duplicate = await prisma.capabilityEdge.findFirst({
      where: {
        OR: [
          { sourceId: data.sourceId, targetId: data.targetId },
          { sourceId: data.targetId, targetId: data.sourceId },
        ],
      },
    });
    if (duplicate) {
      res.status(409).json({ error: "An edge between these nodes already exists" });
      return;
    }

    const edge = await prisma.capabilityEdge.create({ data });
    res.status(201).json(edge);
  } catch (error) {
    console.error("Error creating edge:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const updateEdge = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { data, error } = validateEdgeBody(req.body);
    if (error || !data) {
      res.status(400).json({ error: error || "Invalid edge payload" });
      return;
    }

    const existing = await prisma.capabilityEdge.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Edge not found" });
      return;
    }

    const [source, target] = await Promise.all([
      prisma.capabilityNode.findUnique({ where: { id: data.sourceId } }),
      prisma.capabilityNode.findUnique({ where: { id: data.targetId } }),
    ]);
    if (!source || !target) {
      res.status(404).json({ error: "Both source and target nodes must exist" });
      return;
    }

    const duplicate = await prisma.capabilityEdge.findFirst({
      where: {
        id: { not: id },
        OR: [
          { sourceId: data.sourceId, targetId: data.targetId },
          { sourceId: data.targetId, targetId: data.sourceId },
        ],
      },
    });
    if (duplicate) {
      res.status(409).json({ error: "An edge between these nodes already exists" });
      return;
    }

    const edge = await prisma.capabilityEdge.update({
      where: { id },
      data,
    });
    res.json(edge);
  } catch (error) {
    console.error("Error updating edge:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const deleteEdge = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const existing = await prisma.capabilityEdge.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Edge not found" });
      return;
    }

    await prisma.capabilityEdge.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error) {
    console.error("Error deleting edge:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

import { Request, Response } from "express";
import { prisma } from "@studio/database";
import { hasValidToken } from "../../../middleware/requireAuth";

export const getProjects = async (req: Request, res: Response) => {
  try {
    // Drafts are only returned to a verified admin
    const isAdmin = hasValidToken(req);
    
    const projects = await prisma.project.findMany({
      where: isAdmin ? {} : { published: true },
      include: {
        media: {
          orderBy: { order: "asc" },
        },
        categories: true,
        technologies: true,
      },
      orderBy: { order: "asc" },
    });
    res.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const updateProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, published } = req.body ?? {};
    const badText = (v: unknown) => v !== undefined && (typeof v !== "string" || !v.trim());
    if (badText(title) || badText(description) || (published !== undefined && typeof published !== "boolean")) {
      res.status(400).json({ error: "Invalid project data" });
      return;
    }

    const project = await prisma.project.update({
      where: { id: id as string },
      data: {
        title,
        description,
        published
      },
    });
    res.json(project);
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

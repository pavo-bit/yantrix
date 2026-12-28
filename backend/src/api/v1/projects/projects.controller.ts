import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "@studio/database";
import { extractToken, getJwtSecret } from "../../../utils/security";

function isVerifiedAdmin(req: Request): boolean {
  const token = extractToken(req);
  if (!token) return false;

  try {
    jwt.verify(token, getJwtSecret());
    return true;
  } catch {
    return false;
  }
}

export const getProjects = async (req: Request, res: Response) => {
  try {
    const isAdmin = isVerifiedAdmin(req);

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
    const { title, description, published } = req.body;

    const project = await prisma.project.update({
      where: { id: id as string },
      data: {
        title,
        description,
        published,
      },
    });
    res.json(project);
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

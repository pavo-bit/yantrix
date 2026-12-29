import { Request, Response } from "express";
import { prisma } from "@studio/database";

export const getProjects = async (req: Request, res: Response) => {
  try {
    // If request comes with auth token (admin), return all projects, else return published
    const isAdmin = req.headers.authorization ? true : false;
    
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
        published
      },
    });
    res.json(project);
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

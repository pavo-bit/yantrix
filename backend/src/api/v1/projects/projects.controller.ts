import { Request, Response } from "express";
import { prisma } from "@studio/database";
import { verifyAdminFromRequest } from "../../../middleware/requireAuth";

interface MediaInput {
  url: string;
  type: "IMAGE" | "VIDEO";
  order: number;
}

interface ValidatedProjectInput {
  title: string;
  slug: string;
  description: string;
  year: number;
  client: string | null;
  liveUrl: string | null;
  published: boolean;
  featured: boolean;
  order: number;
  media: MediaInput[];
  categories: string[];
  technologies: string[];
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isValidUrlOrPath(val: string): boolean {
  if (val.startsWith("/")) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function validateProjectPayload(
  body: unknown,
  isPartial = false
): { data?: Partial<ValidatedProjectInput>; error?: string } {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body" };
  }

  const raw = body as Record<string, unknown>;
  const data: Partial<ValidatedProjectInput> = {};

  if (!isPartial || raw.title !== undefined) {
    if (typeof raw.title !== "string" || raw.title.trim().length < 2 || raw.title.trim().length > 140) {
      return { error: "Title must be between 2 and 140 characters" };
    }
    data.title = raw.title.trim();
  }

  if (!isPartial || raw.slug !== undefined) {
    const candidate =
      typeof raw.slug === "string" && raw.slug.trim()
        ? slugify(raw.slug)
        : data.title
          ? slugify(data.title)
          : "";
    if (!candidate || candidate.length > 160) {
      return { error: "A valid slug is required" };
    }
    data.slug = candidate;
  }

  if (!isPartial || raw.description !== undefined) {
    if (
      typeof raw.description !== "string" ||
      raw.description.trim().length < 5 ||
      raw.description.trim().length > 3000
    ) {
      return { error: "Description must be between 5 and 3000 characters" };
    }
    data.description = raw.description.trim();
  }

  if (!isPartial || raw.year !== undefined) {
    const parsedYear = Number(raw.year);
    if (!Number.isInteger(parsedYear) || parsedYear < 2000 || parsedYear > 2100) {
      return { error: "Year must be an integer between 2000 and 2100" };
    }
    data.year = parsedYear;
  }

  if (raw.client !== undefined) {
    if (raw.client !== null && typeof raw.client !== "string") {
      return { error: "Client must be a string" };
    }
    data.client = raw.client ? raw.client.trim().slice(0, 120) : null;
  }

  if (raw.liveUrl !== undefined) {
    if (raw.liveUrl !== null && typeof raw.liveUrl !== "string") {
      return { error: "Live URL must be a string" };
    }
    const trimmed = raw.liveUrl ? raw.liveUrl.trim() : "";
    if (trimmed && !isValidUrlOrPath(trimmed)) {
      return { error: "Live URL must be a valid http(s) URL or relative path" };
    }
    data.liveUrl = trimmed || null;
  }

  if (raw.published !== undefined) {
    if (typeof raw.published !== "boolean") {
      return { error: "Published must be a boolean" };
    }
    data.published = raw.published;
  }

  if (raw.featured !== undefined) {
    if (typeof raw.featured !== "boolean") {
      return { error: "Featured must be a boolean" };
    }
    data.featured = raw.featured;
  }

  if (raw.order !== undefined) {
    const parsedOrder = Number(raw.order);
    if (!Number.isInteger(parsedOrder) || parsedOrder < 0 || parsedOrder > 10000) {
      return { error: "Order must be a non-negative integer" };
    }
    data.order = parsedOrder;
  }

  if (raw.categories !== undefined) {
    if (!Array.isArray(raw.categories)) {
      return { error: "Categories must be an array of strings" };
    }
    data.categories = Array.from(
      new Set(
        raw.categories
          .map((c) => (typeof c === "string" ? c.trim() : ""))
          .filter(Boolean)
      )
    );
  }

  if (raw.technologies !== undefined) {
    if (!Array.isArray(raw.technologies)) {
      return { error: "Technologies must be an array of strings" };
    }
    data.technologies = Array.from(
      new Set(
        raw.technologies
          .map((t) => (typeof t === "string" ? t.trim() : ""))
          .filter(Boolean)
      )
    );
  }

  if (raw.media !== undefined) {
    if (!Array.isArray(raw.media)) {
      return { error: "Media must be an array" };
    }
    const normalizedMedia: MediaInput[] = [];
    for (let i = 0; i < raw.media.length; i += 1) {
      const item = raw.media[i] as Record<string, unknown>;
      const url = typeof item?.url === "string" ? item.url.trim() : "";
      if (!url || !isValidUrlOrPath(url)) {
        return { error: `Media item ${i + 1} has an invalid URL` };
      }
      const type = item?.type === "VIDEO" ? "VIDEO" : "IMAGE";
      const order = Number.isInteger(Number(item?.order)) ? Number(item.order) : i + 1;
      normalizedMedia.push({ url, type, order });
    }
    data.media = normalizedMedia;
  }

  return { data };
}

export const getProjects = async (req: Request, res: Response) => {
  try {
    const admin = await verifyAdminFromRequest(req);
    const canViewDrafts = Boolean(
      admin && ["MASTER", "EDITOR", "VIEWER"].includes(admin.role)
    );

    const projects = await prisma.project.findMany({
      where: canViewDrafts ? {} : { published: true },
      include: {
        media: { orderBy: { order: "asc" } },
        categories: true,
        technologies: true,
      },
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
    });
    res.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const createProject = async (req: Request, res: Response) => {
  try {
    const { data, error } = validateProjectPayload(req.body, false);
    if (error || !data) {
      res.status(400).json({ error: error || "Invalid project payload" });
      return;
    }

    const existing = await prisma.project.findUnique({
      where: { slug: data.slug! },
      select: { id: true },
    });
    if (existing) {
      res.status(409).json({ error: "A project with this slug already exists" });
      return;
    }

    const project = await prisma.project.create({
      data: {
        title: data.title!,
        slug: data.slug!,
        description: data.description!,
        year: data.year!,
        client: data.client ?? null,
        liveUrl: data.liveUrl ?? null,
        published: data.published ?? false,
        featured: data.featured ?? false,
        order: data.order ?? 0,
        ...(data.media?.length
          ? { create: undefined, media: { create: data.media } }
          : {}),
        ...(data.categories?.length
          ? {
              categories: {
                connectOrCreate: data.categories.map((name) => ({
                  where: { name },
                  create: { name },
                })),
              },
            }
          : {}),
        ...(data.technologies?.length
          ? {
              technologies: {
                connectOrCreate: data.technologies.map((name) => ({
                  where: { name },
                  create: { name },
                })),
              },
            }
          : {}),
      },
      include: {
        media: { orderBy: { order: "asc" } },
        categories: true,
        technologies: true,
      },
    });

    res.status(201).json(project);
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const updateProject = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { data, error } = validateProjectPayload(req.body, true);
    if (error || !data) {
      res.status(400).json({ error: error || "Invalid project payload" });
      return;
    }

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Project not found" });
      return;
    }

    if (data.slug && data.slug !== existing.slug) {
      const slugConflict = await prisma.project.findUnique({
        where: { slug: data.slug },
        select: { id: true },
      });
      if (slugConflict) {
        res.status(409).json({ error: "Another project already uses this slug" });
        return;
      }
    }

    const project = await prisma.$transaction(async (tx) => {
      if (data.media !== undefined) {
        await tx.projectMedia.deleteMany({ where: { projectId: id } });
      }

      return tx.project.update({
        where: { id },
        data: {
          ...(data.title !== undefined ? { title: data.title } : {}),
          ...(data.slug !== undefined ? { slug: data.slug } : {}),
          ...(data.description !== undefined ? { description: data.description } : {}),
          ...(data.year !== undefined ? { year: data.year } : {}),
          ...(data.client !== undefined ? { client: data.client } : {}),
          ...(data.liveUrl !== undefined ? { liveUrl: data.liveUrl } : {}),
          ...(data.published !== undefined ? { published: data.published } : {}),
          ...(data.featured !== undefined ? { featured: data.featured } : {}),
          ...(data.order !== undefined ? { order: data.order } : {}),
          ...(data.media !== undefined && data.media.length > 0
            ? { media: { create: data.media } }
            : {}),
          ...(data.categories !== undefined
            ? {
                categories: {
                  set: [],
                  connectOrCreate: data.categories.map((name) => ({
                    where: { name },
                    create: { name },
                  })),
                },
              }
            : {}),
          ...(data.technologies !== undefined
            ? {
                technologies: {
                  set: [],
                  connectOrCreate: data.technologies.map((name) => ({
                    where: { name },
                    create: { name },
                  })),
                },
              }
            : {}),
        },
        include: {
          media: { orderBy: { order: "asc" } },
          categories: true,
          technologies: true,
        },
      });
    });

    res.json(project);
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const reorderProjects = async (req: Request, res: Response) => {
  try {
    const orderedIds = (req.body as { orderedIds?: unknown })?.orderedIds;
    if (
      !Array.isArray(orderedIds) ||
      orderedIds.length === 0 ||
      orderedIds.some((id) => typeof id !== "string" || !id.trim())
    ) {
      res.status(400).json({ error: "orderedIds must be a non-empty array of IDs" });
      return;
    }

    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.project.update({
          where: { id },
          data: { order: index + 1 },
        })
      )
    );

    res.json({ ok: true });
  } catch (error) {
    console.error("Error reordering projects:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Project not found" });
      return;
    }

    await prisma.project.delete({ where: { id } });
    res.json({ ok: true });
  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

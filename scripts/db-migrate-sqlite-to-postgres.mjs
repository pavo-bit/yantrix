import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

/**
 * Non-destructive SQLite -> PostgreSQL export/import utility.
 *
 * Step 1 (export): NODE_ENV=development DATABASE_URL="file:./dev.db" node scripts/db-migrate-sqlite-to-postgres.mjs export
 * Step 2 (import): DATABASE_URL="postgresql://..." node scripts/db-migrate-sqlite-to-postgres.mjs import <backup-file.json>
 */
const mode = process.argv[2];
const backupArg = process.argv[3];

async function exportAll() {
  const prisma = new PrismaClient();
  try {
    const [
      categories,
      technologies,
      projects,
      nodes,
      edges,
      inquiries,
      admins,
    ] = await Promise.all([
      prisma.category.findMany(),
      prisma.technology.findMany(),
      prisma.project.findMany({
        include: {
          media: true,
          categories: { select: { id: true, name: true } },
          technologies: { select: { id: true, name: true } },
        },
      }),
      prisma.capabilityNode.findMany(),
      prisma.capabilityEdge.findMany(),
      prisma.inquiry.findMany(),
      prisma.admin.findMany(),
    ]);

    const snapshot = {
      exportedAt: new Date().toISOString(),
      counts: {
        categories: categories.length,
        technologies: technologies.length,
        projects: projects.length,
        nodes: nodes.length,
        edges: edges.length,
        inquiries: inquiries.length,
        admins: admins.length,
      },
      data: {
        categories,
        technologies,
        projects,
        nodes,
        edges,
        inquiries,
        admins,
      },
    };

    const backupDir = path.resolve("database/backups");
    fs.mkdirSync(backupDir, { recursive: true });
    const outFile = path.join(
      backupDir,
      `snapshot-${new Date().toISOString().replace(/[:.]/g, "-")}.json`
    );
    fs.writeFileSync(outFile, JSON.stringify(snapshot, null, 2));
    console.log(`Exported snapshot to ${outFile}`);
    console.log("Counts:", snapshot.counts);
  } finally {
    await prisma.$disconnect();
  }
}

async function importAll(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    throw new Error("Provide a valid snapshot JSON file path to import.");
  }

  const snapshot = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const prisma = new PrismaClient();

  try {
    await prisma.$transaction(async (tx) => {
      for (const cat of snapshot.data.categories) {
        await tx.category.upsert({
          where: { id: cat.id },
          update: { name: cat.name },
          create: cat,
        });
      }

      for (const tech of snapshot.data.technologies) {
        await tx.technology.upsert({
          where: { id: tech.id },
          update: { name: tech.name, iconUrl: tech.iconUrl },
          create: tech,
        });
      }

      for (const proj of snapshot.data.projects) {
        const { media, categories, technologies, ...projFields } = proj;
        await tx.project.upsert({
          where: { id: projFields.id },
          update: {},
          create: {
            ...projFields,
            categories: { connect: categories.map((c) => ({ id: c.id })) },
            technologies: { connect: technologies.map((t) => ({ id: t.id })) },
          },
        });
        for (const m of media) {
          await tx.projectMedia.upsert({
            where: { id: m.id },
            update: {},
            create: m,
          });
        }
      }

      for (const node of snapshot.data.nodes) {
        await tx.capabilityNode.upsert({
          where: { id: node.id },
          update: {},
          create: node,
        });
      }

      for (const edge of snapshot.data.edges) {
        await tx.capabilityEdge.upsert({
          where: { id: edge.id },
          update: {},
          create: edge,
        });
      }

      for (const inq of snapshot.data.inquiries) {
        await tx.inquiry.upsert({
          where: { id: inq.id },
          update: {},
          create: inq,
        });
      }

      for (const admin of snapshot.data.admins) {
        await tx.admin.upsert({
          where: { id: admin.id },
          update: {},
          create: admin,
        });
      }
    });

    const verifiedCounts = {
      categories: await prisma.category.count(),
      technologies: await prisma.technology.count(),
      projects: await prisma.project.count(),
      nodes: await prisma.capabilityNode.count(),
      edges: await prisma.capabilityEdge.count(),
      inquiries: await prisma.inquiry.count(),
      admins: await prisma.admin.count(),
    };

    console.log("Import & verification complete. Target counts:", verifiedCounts);
  } finally {
    await prisma.$disconnect();
  }
}

if (mode === "export") {
  exportAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else if (mode === "import") {
  importAll(backupArg).catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  console.error("Usage: node scripts/db-migrate-sqlite-to-postgres.mjs <export|import> [snapshot.json]");
  process.exit(1);
}

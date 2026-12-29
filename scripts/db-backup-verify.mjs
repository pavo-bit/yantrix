import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

async function verifyBackupAndRestore() {
  const sourceDb = path.resolve("database/prisma/dev.db");
  const backupDir = path.resolve("database/backups");
  fs.mkdirSync(backupDir, { recursive: true });

  if (!fs.existsSync(sourceDb)) {
    throw new Error(`Source SQLite DB not found at ${sourceDb}`);
  }

  const backupFile = path.join(backupDir, "verify-restore.db");
  fs.copyFileSync(sourceDb, backupFile);

  const prismaSource = new PrismaClient({
    datasources: { db: { url: `file:${sourceDb}` } },
  });
  const prismaBackup = new PrismaClient({
    datasources: { db: { url: `file:${backupFile}` } },
  });

  try {
    const [srcProjects, srcNodes, srcEdges, srcInquiries, srcAdmins] =
      await Promise.all([
        prismaSource.project.count(),
        prismaSource.capabilityNode.count(),
        prismaSource.capabilityEdge.count(),
        prismaSource.inquiry.count(),
        prismaSource.admin.count(),
      ]);

    const [bakProjects, bakNodes, bakEdges, bakInquiries, bakAdmins] =
      await Promise.all([
        prismaBackup.project.count(),
        prismaBackup.capabilityNode.count(),
        prismaBackup.capabilityEdge.count(),
        prismaBackup.inquiry.count(),
        prismaBackup.admin.count(),
      ]);

    const countsMatch =
      srcProjects === bakProjects &&
      srcNodes === bakNodes &&
      srcEdges === bakEdges &&
      srcInquiries === bakInquiries &&
      srcAdmins === bakAdmins;

    if (!countsMatch) {
      throw new Error("Backup verification failed: record counts do not match.");
    }

    console.log("Backup & restore verification passed:", {
      projects: bakProjects,
      nodes: bakNodes,
      edges: bakEdges,
      inquiries: bakInquiries,
      admins: bakAdmins,
    });
  } finally {
    await prismaSource.$disconnect();
    await prismaBackup.$disconnect();
    if (fs.existsSync(backupFile)) {
      fs.unlinkSync(backupFile);
    }
  }
}

verifyBackupAndRestore().catch((err) => {
  console.error(err);
  process.exit(1);
});

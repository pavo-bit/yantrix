import fs from "node:fs";
import path from "node:path";

const dbPath = path.resolve(process.cwd(), "prisma", "dev.db");
const backupDir = path.resolve(process.cwd(), "backups");

if (!fs.existsSync(dbPath)) {
  console.error("Database file not found:", dbPath);
  process.exit(1);
}

fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const target = path.join(backupDir, `dev-${stamp}.db`);
fs.copyFileSync(dbPath, target);
console.log("Database backed up to:", target);

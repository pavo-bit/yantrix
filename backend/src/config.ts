import "dotenv/config";
import { randomBytes } from "node:crypto";

const secret = process.env.JWT_SECRET;

if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) {
  throw new Error("JWT_SECRET must be set to at least 32 characters in production");
}
if (!secret) {
  console.warn("JWT_SECRET is not set: using a random one, so logins reset when the server restarts.");
}

export const JWT_SECRET: string = secret || randomBytes(48).toString("hex");
export const PORT = process.env.PORT || 4000;
/** Comma separated list of sites allowed to call the API from a browser. */
export const CORS_ORIGINS = (process.env.CORS_ORIGIN || "http://localhost:3000,http://localhost:3001")
  .split(",")
  .map((o) => o.trim());

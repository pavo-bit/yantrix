export interface BackendEnv {
  nodeEnv: "development" | "test" | "production";
  isProduction: boolean;
  port: number;
  jwtSecret: string;
  allowedOrigins: string[];
  cookieDomain?: string | undefined;
  cookieSameSite: "lax" | "strict" | "none";
  databaseUrl: string;
  resendApiKey?: string | undefined;
  enquiryToEmail?: string | undefined;
  enquiryFromEmail?: string | undefined;
}

function parseOrigins(raw: string | undefined, defaults: string[]): string[] {
  const list = (raw || "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return list.length > 0 ? list : defaults;
}

export function loadBackendEnv(): BackendEnv {
  const rawNodeEnv = process.env.NODE_ENV;
  const nodeEnv: BackendEnv["nodeEnv"] =
    rawNodeEnv === "production" || rawNodeEnv === "test"
      ? rawNodeEnv
      : "development";
  const isProduction = nodeEnv === "production";

  const jwtSecret = process.env.JWT_SECRET?.trim();
  if (!jwtSecret) {
    throw new Error("FATAL: JWT_SECRET environment variable is required.");
  }

  const port = Number(process.env.PORT || 4000);
  if (!Number.isFinite(port) || port <= 0) {
    throw new Error("FATAL: PORT must be a positive number.");
  }

  const defaultOrigins = isProduction
    ? []
    : ["http://localhost:3000", "http://localhost:3001"];

  const explicitOrigins = [
    process.env.PUBLIC_WEB_URL,
    process.env.ADMIN_URL,
  ]
    .filter((v): v is string => Boolean(v?.trim()))
    .map((v) => v.trim().replace(/\/+$/, ""));

  const allowedOrigins = Array.from(
    new Set([
      ...parseOrigins(process.env.ALLOWED_ORIGINS, defaultOrigins),
      ...explicitOrigins,
    ])
  );

  if (isProduction && allowedOrigins.length === 0) {
    throw new Error(
      "FATAL: ALLOWED_ORIGINS (or PUBLIC_WEB_URL / ADMIN_URL) is required in production."
    );
  }

  const rawSameSite = process.env.COOKIE_SAME_SITE?.trim().toLowerCase();
  const cookieSameSite: BackendEnv["cookieSameSite"] =
    rawSameSite === "strict" || rawSameSite === "none" || rawSameSite === "lax"
      ? rawSameSite
      : "lax";

  const databaseUrl =
    process.env.DATABASE_URL?.trim() || "file:./dev.db";

  return {
    nodeEnv,
    isProduction,
    port,
    jwtSecret,
    allowedOrigins,
    cookieDomain: process.env.COOKIE_DOMAIN?.trim() || undefined,
    cookieSameSite,
    databaseUrl,
    resendApiKey: process.env.RESEND_API_KEY?.trim() || undefined,
    enquiryToEmail: process.env.ENQUIRY_TO_EMAIL?.trim() || undefined,
    enquiryFromEmail: process.env.ENQUIRY_FROM_EMAIL?.trim() || undefined,
  };
}

let cachedEnv: BackendEnv | null = null;

export function getBackendEnv(): BackendEnv {
  if (!cachedEnv) {
    cachedEnv = loadBackendEnv();
  }
  return cachedEnv;
}

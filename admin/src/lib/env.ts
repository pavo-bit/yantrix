const DEFAULT_DEV_API_URL = "http://localhost:4000";

export function getAdminApiUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_API_URL must be configured in production.");
  }
  return DEFAULT_DEV_API_URL;
}

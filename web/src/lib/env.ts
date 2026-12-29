const DEFAULT_WEB_URL = "http://localhost:3000";
const DEFAULT_API_URL = "http://localhost:4000";

function normalizeUrl(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  if (!trimmed) return fallback;
  return trimmed.replace(/\/+$/, "");
}

/**
 * Public website base URL (used for metadata, sitemap, robots).
 */
export function getPublicWebUrl(): string {
  return normalizeUrl(process.env.NEXT_PUBLIC_WEB_URL, DEFAULT_WEB_URL);
}

/**
 * Server-side backend API base URL. Falls back to NEXT_PUBLIC_API_URL if set.
 */
export function getBackendApiUrl(): string {
  return normalizeUrl(
    process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL,
    DEFAULT_API_URL
  );
}

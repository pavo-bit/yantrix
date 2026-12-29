import { getAdminApiUrl } from "./env";

export async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const baseUrl = getAdminApiUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return fetch(`${baseUrl}${normalizedPath}`, {
    ...init,
    credentials: "include",
  });
}

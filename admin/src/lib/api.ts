export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** fetch with the admin token. An expired session goes back to the login page. */
export async function apiFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = localStorage.getItem("admin_token");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store" });
  if (res.status === 401) {
    localStorage.removeItem("admin_token");
    window.location.assign("/login");
  }
  return res;
}

import { SelectedWorksClient } from "./SelectedWorksClient";
import { API_BASE_URL } from "@/lib/api";

// Ensure this component always fetches fresh data from our API
export const dynamic = 'force-dynamic';

export async function SelectedWorks() {
  let projects = [];

  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/projects`, {
      cache: 'no-store'
    });
    
    if (res.ok) {
      projects = await res.json();
    } else {
      console.error("Failed to fetch projects:", res.statusText);
    }
  } catch (err) {
    console.error("API Fetch Error (is the API running?):", err);
  }

  return <SelectedWorksClient projects={projects} />;
}

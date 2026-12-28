import { SelectedWorksClient } from "./SelectedWorksClient";

// Ensure this component always fetches fresh data from our API
export const dynamic = 'force-dynamic';

export async function SelectedWorks() {
  let projects = [];

  try {
    // Assuming the API is running locally on port 4000
    const res = await fetch("http://localhost:4000/api/v1/projects", {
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

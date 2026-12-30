import { API_BASE_URL } from "@/lib/api";
import type { Project } from "@/features/selectedWorks/components/ProjectCard";
import { WorkSectionClient } from "./WorkSectionClient";

export async function WorkSection() {
  let projects: Project[] = [];

  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/projects`, {
      next: { revalidate: 300 },
    });
    if (res.ok) {
      projects = await res.json();
    }
  } catch {
    // When backend is offline, hide error text on public sections
    projects = [];
  }

  return <WorkSectionClient projects={projects} />;
}

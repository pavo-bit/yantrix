import { getBackendApiUrl } from "@/lib/env";
import type { Project } from "./ProjectCard";
import { SelectedWorksClient } from "./SelectedWorksClient";

export const dynamic = "force-dynamic";

export async function SelectedWorks() {
  let projects: Project[] = [];
  let error: string | null = null;

  try {
    const res = await fetch(`${getBackendApiUrl()}/api/v1/projects`, {
      cache: "no-store",
    });

    if (res.ok) {
      const data = await res.json();
      projects = Array.isArray(data) ? data : [];
    } else {
      error = `Unable to load projects (${res.status}).`;
    }
  } catch {
    error = "Projects service is currently unreachable.";
  }

  return <SelectedWorksClient projects={projects} error={error} />;
}

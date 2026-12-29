"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectCard, type Project } from "./ProjectCard";

interface SelectedWorksClientProps {
  projects: Project[];
  error?: string | null;
}

export function SelectedWorksClient({
  projects,
  error = null,
}: SelectedWorksClientProps) {
  return (
    <section
      id="work"
      className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-32 border-b border-[#C5CBD3]/15"
    >
      <div className="space-y-12">
        <SectionHeading
          eyebrow="Selected Works"
          title="Recent platforms and systems."
          description="Live portfolio entries managed through our CMS."
        />

        {error ? (
          <div
            role="alert"
            className="border border-[#C5CBD3]/20 bg-[#0F1014] p-8 text-sm text-[#EEF0F4]"
          >
            {error}
          </div>
        ) : projects.length === 0 ? (
          <div className="border border-[#C5CBD3]/15 bg-[#0F1014] p-8 text-sm text-[#A9AFB9]">
            No published case studies yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

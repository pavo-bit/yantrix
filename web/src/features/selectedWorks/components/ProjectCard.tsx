"use client";

import Image from "next/image";

type ProjectMedia = { url: string; type: string };
type Category = { name: string };
type Technology = { name: string };

export type Project = {
  id: string;
  title: string;
  slug: string;
  description: string;
  year: number;
  client: string;
  media: ProjectMedia[];
  categories: Category[];
  technologies: Technology[];
};

export function ProjectCard({
  project,
  onSelect,
}: {
  project: Project;
  onSelect: (project: Project) => void;
}) {
  const imageUrl = project.media[0]?.url || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(project)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(project);
        }
      }}
      className="project-card group relative h-[60vh] w-[80vw] md:w-[50vw] lg:w-[40vw] flex-shrink-0 mx-4 rounded-sm cursor-pointer p-[1px] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-electric-cyan)]"
    >
      
      {/* Animated Glowing Gradient Border */}
      <div className="absolute inset-[-50%] bg-gradient-to-br from-transparent via-[var(--color-muted-silver)] to-transparent opacity-0 group-hover:opacity-100 transition-all duration-1000 group-hover:rotate-180 ease-out z-0" />
      
      {/* Inner Card Frame */}
      <div className="relative w-full h-full bg-[var(--color-deep-void)] overflow-hidden rounded-sm z-10">
        
        <div className="absolute inset-0 bg-black/10 z-20 group-hover:bg-transparent transition-colors duration-500" />
        
        <Image
          src={imageUrl}
          alt={project.title}
          fill
          className="object-cover transition-transform duration-1000 group-hover:scale-105"
        />
        
        <div className="absolute inset-0 z-30 flex flex-col justify-end p-8 text-white opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-muted-silver)] mb-2">
            {project.client} · {project.year}
          </div>
          <h3 className="font-editorial text-4xl md:text-5xl">{project.title}</h3>
          <p className="font-mono text-sm text-[var(--color-muted-silver)] mt-2">
            {project.categories.map((c) => c.name).join(" / ")}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((t) => (
              <span key={t.name} className="text-xs font-mono uppercase tracking-widest border border-[var(--color-muted-silver)]/50 px-2 py-1 rounded-sm">
                {t.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

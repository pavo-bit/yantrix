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

export function ProjectCard({ project }: { project: Project }) {
  const imageUrl =
    project.media?.[0]?.url ||
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop";

  return (
    <article className="group bg-[#0F1014] border border-[#C5CBD3]/20 hover:border-[#C5CBD3]/50 transition-colors flex flex-col overflow-hidden">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#07070A] border-b border-[#C5CBD3]/15">
        <Image
          src={imageUrl}
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover opacity-85 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-300"
        />
      </div>

      <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.18em] text-[#C5CBD3]">
            <span>
              {project.categories?.map((c) => c.name).join(" · ") || "Platform"}
            </span>
            <span className="text-[#A9AFB9]">{project.year}</span>
          </div>

          <h3 className="font-[family-name:var(--font-heading)] text-3xl font-normal text-[#EEF0F4]">
            {project.title}
          </h3>

          <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
            {project.description}
          </p>
        </div>

        {project.technologies?.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#C5CBD3]/10">
            {project.technologies.map((t) => (
              <span
                key={t.name}
                className="text-xs uppercase tracking-[0.14em] text-[#C5CBD3] border border-[#C5CBD3]/25 px-2.5 py-1"
              >
                {t.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

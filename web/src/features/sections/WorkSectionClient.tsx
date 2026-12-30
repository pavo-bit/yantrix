"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { useMotion } from "@/features/card/MotionContext";
import type { Project } from "@/features/selectedWorks/components/ProjectCard";
import { PortfolioFirstPageTemplate } from "@/features/selectedWorks/components/PortfolioFirstPageTemplate";

export function WorkSectionClient({ projects }: { projects: Project[] }) {
  const { selectServiceForEnquiry } = useMotion();
  const [selected, setSelected] = useState<Project | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!selected) return;
    closeBtnRef.current?.focus();
    const opener = openerRef.current;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      opener?.focus({ preventScroll: true });
    };
  }, [selected]);

  const isPortfolio = (p: Project) =>
    p.slug === "anupam-jena-portfolio" || Boolean(p.liveUrl?.includes("anupamjena.netlify.app"));

  return (
    <section id="work" className="py-20 md:py-24 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6" data-card-slot="work">
          <div className="max-w-2xl space-y-3">
            <p className="text-[14px] font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
              Selected Work
            </p>
            <h2 className="section-heading">Problems we have solved.</h2>
          </div>

          <a href="#process" className="btn-secondary self-start md:self-auto">
            See our process
          </a>
        </div>

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, idx) => {
              const img = project.media[0]?.url;
              return (
                <FloatingCard key={project.id} levitateIndex={(idx % 3) as 0 | 1 | 2}>
                  <article className="space-y-4">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#D6DEEC]/15 bg-[#05070D]">
                      {isPortfolio(project) ? (
                        <PortfolioFirstPageTemplate compact />
                      ) : img ? (
                        <Image
                          src={img}
                          alt={project.title}
                          fill
                          unoptimized={
                            !img.startsWith("https://images.unsplash.com/") &&
                            !img.startsWith("https://anupamjena.netlify.app/")
                          }
                          sizes="(min-width: 1024px) 320px, (min-width: 768px) 45vw, 90vw"
                          className="object-cover"
                        />
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      <p className="text-[14px] text-[#A3ACBB]">
                        {[project.client, project.year].filter(Boolean).join(" · ")}
                      </p>
                      <h3 className="font-display text-2xl md:text-3xl font-medium text-[#F1F4F8]">
                        {project.title}
                      </h3>
                      <p className="text-[15px] text-[#A3ACBB] line-clamp-3">
                        {project.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#D6DEEC]/15 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          openerRef.current = e.currentTarget;
                          setSelected(project);
                        }}
                        className="inline-flex items-center gap-2 min-h-[44px] text-[15px] font-medium text-[#D6DEEC] hover:text-[#F1F4F8] cursor-pointer"
                      >
                        <span>View details</span>
                        <ArrowRight className="w-4 h-4" aria-hidden />
                      </button>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 min-h-[44px] text-[14px] text-[#A3ACBB] hover:text-[#F1F4F8]"
                        >
                          <span>Live site</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden />
                        </a>
                      )}
                    </div>
                  </article>
                </FloatingCard>
              );
            })}
          </div>
        ) : (
          <FloatingCard>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h3 className="font-display text-3xl font-medium text-[#F1F4F8]">
                  Case studies available on request
                </h3>
                <p className="text-[16px] text-[#A3ACBB]">
                  Ask us for live demos of our ERP modules, websites, and custom client systems.
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectServiceForEnquiry("Website")}
                className="btn-primary self-start cursor-pointer"
              >
                Request examples
              </button>
            </div>
          </FloatingCard>
        )}
      </div>

      {/* Accessible Project Detail Dialog */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="work-dialog-title"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 overflow-y-auto"
          onClick={() => setSelected(null)}
        >
          <div
            className="yantrix-card-surface w-full max-w-4xl max-h-[90dvh] overflow-y-auto grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative min-h-[280px] bg-[#05070D]">
              {isPortfolio(selected) ? (
                <PortfolioFirstPageTemplate compact={false} />
              ) : selected.media[0]?.url ? (
                <Image
                  src={selected.media[0].url}
                  alt={selected.title}
                  fill
                  unoptimized={
                    !selected.media[0].url.startsWith("https://images.unsplash.com/") &&
                    !selected.media[0].url.startsWith("https://anupamjena.netlify.app/")
                  }
                  className="object-cover"
                />
              ) : null}
            </div>

            <div className="p-6 md:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[14px] text-[#A3ACBB]">
                    {[selected.client, selected.year].filter(Boolean).join(" · ")}
                  </span>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close project details"
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#D6DEEC]/25 text-[#F1F4F8] hover:border-[#D6DEEC] cursor-pointer"
                  >
                    <X className="w-5 h-5" aria-hidden />
                  </button>
                </div>

                <h3 id="work-dialog-title" className="font-display text-3xl md:text-4xl font-medium text-[#F1F4F8]">
                  {selected.title}
                </h3>

                <p className="text-[16px] text-[#A3ACBB] leading-relaxed">
                  {selected.description}
                </p>

                {selected.liveUrl && (
                  <a
                    href={selected.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <span>Visit live site</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden />
                  </a>
                )}
              </div>

              <div className="pt-4 border-t border-[#D6DEEC]/15 flex flex-wrap gap-2">
                {selected.categories.map((c) => (
                  <span
                    key={c.name}
                    className="rounded-full border border-[#D6DEEC]/20 px-3 py-1 text-[14px] text-[#D6DEEC]"
                  >
                    {c.name}
                  </span>
                ))}
                {selected.technologies.map((t) => (
                  <span
                    key={t.name}
                    className="rounded-full border border-[#D6DEEC]/15 px-3 py-1 text-[14px] text-[#A3ACBB]"
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

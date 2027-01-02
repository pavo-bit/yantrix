"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { SectionReveal } from "@/features/card/SectionReveal";
import { useMotion } from "@/features/card/MotionContext";
import type { Project } from "@/features/selectedWorks/components/ProjectCard";
import { PortfolioFirstPageTemplate } from "@/features/selectedWorks/components/PortfolioFirstPageTemplate";

export function WorkSectionClient({ projects }: { projects: Project[] }) {
  const { selectServiceForEnquiry, paused } = useMotion();
  const [selected, setSelected] = useState<Project | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const toggleProject = (next: Project | null) => {
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (!paused && doc.startViewTransition) {
      doc.startViewTransition(() => setSelected(next));
    } else {
      setSelected(next);
    }
  };

  useEffect(() => {
    if (!selected) return;
    closeBtnRef.current?.focus();
    const opener = openerRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        toggleProject(null);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
      opener?.focus({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const isPortfolio = (p: Project) =>
    p.slug === "anupam-jena-portfolio" || Boolean(p.liveUrl?.includes("anupamjena.netlify.app"));

  return (
    <section id="work" className="py-16 lg:py-28 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl space-y-12">
        <SectionReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="label-text font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
                Selected Work
              </p>
              <h2 className="section-heading">Problems we have solved.</h2>
            </div>

            <a href="#process" className="btn-secondary self-start md:self-auto">
              See our process
            </a>
          </div>
        </SectionReveal>

        {projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, idx) => {
              const img = project.media[0]?.url;
              return (
                <SectionReveal key={project.id} delayMs={idx * 60}>
                  <FloatingCard>
                    <article className="space-y-4">
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#D6DEEC]/15 bg-[#05070D]">
                        {isPortfolio(project) ? (
                          <PortfolioFirstPageTemplate compact />
                        ) : img ? (
                          <Image
                            src={img}
                            alt={project.title}
                            fill
                            unoptimized={img.startsWith("http")}
                            sizes="(min-width: 1024px) 320px, (min-width: 768px) 45vw, 90vw"
                            className="object-cover"
                          />
                        ) : null}
                      </div>

                      <div className="space-y-2">
                        <p className="label-text text-[#A3ACBB]">
                          {[project.client, project.year].filter(Boolean).join(" · ")}
                        </p>
                        <h3 className="card-heading">{project.title}</h3>
                        <p className="body-text text-[#A3ACBB] line-clamp-3">
                          {project.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#D6DEEC]/15 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            openerRef.current = e.currentTarget;
                            toggleProject(project);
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
                            className="inline-flex items-center gap-1 min-h-[44px] label-text text-[#A3ACBB] hover:text-[#F1F4F8]"
                          >
                            <span>Live site</span>
                            <ArrowUpRight className="w-4 h-4" aria-hidden />
                          </a>
                        )}
                      </div>
                    </article>
                  </FloatingCard>
                </SectionReveal>
              );
            })}
          </div>
        ) : (
          <SectionReveal>
            <FloatingCard>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <h3 className="card-heading">Case studies available on request</h3>
                  <p className="body-text text-[#A3ACBB]">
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
          </SectionReveal>
        )}
      </div>

      {/* Accessible Project Detail Dialog */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="work-dialog-title"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-8 overflow-y-auto"
          onClick={() => toggleProject(null)}
        >
          <div
            ref={dialogRef}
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
                  unoptimized={selected.media[0].url.startsWith("http")}
                  className="object-cover"
                />
              ) : null}
            </div>

            <div className="p-6 md:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="label-text text-[#A3ACBB]">
                    {[selected.client, selected.year].filter(Boolean).join(" · ")}
                  </span>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={() => toggleProject(null)}
                    aria-label="Close project details"
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#D6DEEC]/25 text-[#F1F4F8] hover:border-[#D6DEEC] cursor-pointer"
                  >
                    <X className="w-5 h-5" aria-hidden />
                  </button>
                </div>

                <h3 id="work-dialog-title" className="section-heading">
                  {selected.title}
                </h3>

                <p className="body-text text-[#A3ACBB]">{selected.description}</p>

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
                    className="rounded-full border border-[#D6DEEC]/20 px-3 py-1 label-text text-[#D6DEEC]"
                  >
                    {c.name}
                  </span>
                ))}
                {selected.technologies.map((t) => (
                  <span
                    key={t.name}
                    className="rounded-full border border-[#D6DEEC]/15 px-3 py-1 label-text text-[#A3ACBB]"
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

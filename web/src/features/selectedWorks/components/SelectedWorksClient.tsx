"use client";

import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import { Project, ProjectCard } from "./ProjectCard";
import { initHorizontalScroll } from "../animations/horizontalScroll";

export function SelectedWorksClient({ projects }: { projects: Project[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    const cleanup = initHorizontalScroll(containerRef, wrapperRef);
    return () => cleanup?.();
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="selected-works"
      ref={containerRef}
      className="selected-works-section relative w-full h-screen bg-transparent text-[var(--color-deep-void)] overflow-hidden"
    >
      {/* Title */}
      <div className="selected-works-title absolute top-[5%] left-12 z-20 text-[var(--color-deep-void)]">
        <h2 className="font-editorial text-5xl md:text-7xl font-light">
          SELECTED <span className="italic">WORKS</span>
        </h2>
      </div>

      {/* Subtitle & Divider */}
      <div className="selected-works-subtitle absolute top-[15%] left-12 z-20">
        <div className="font-mono text-sm uppercase tracking-widest text-[var(--color-deep-void)]/60">
          CMS Driven Gallery
        </div>
      </div>
      <div className="editorial-divider absolute top-[18%] left-12 z-20 h-px bg-[var(--color-deep-void)]/20 w-full" />

      {/* Horizontal Scroll Wrapper */}
      <div className="h-full flex items-center">
        <div ref={wrapperRef} className="flex pl-[20vw] pr-[20vw]">
          {projects.length > 0 ? (
            projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={setSelectedProject}
              />
            ))
          ) : (
            <div className="font-mono p-12 text-[var(--color-muted-silver)] border border-white/10 rounded-sm bg-black/40 backdrop-blur-sm">
              No published projects available yet.
            </div>
          )}
        </div>
      </div>

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 md:p-12"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
        >
          <div
            className="relative w-full max-w-4xl bg-[var(--color-deep-void)] text-[var(--color-electric-platinum)] border border-white/15 rounded-sm overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-72 md:h-auto min-h-[320px] bg-black">
              <Image
                src={
                  selectedProject.media[0]?.url ||
                  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop"
                }
                alt={selectedProject.title}
                fill
                className="object-cover"
              />
            </div>

            <div className="p-8 md:p-10 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-electric-cyan)]">
                    {selectedProject.client} · {selectedProject.year}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="font-mono text-xs uppercase tracking-widest text-[var(--color-muted-silver)] hover:text-white cursor-pointer"
                  >
                    [ Close ]
                  </button>
                </div>

                <h3 className="font-editorial text-4xl md:text-5xl font-light mb-4">
                  {selectedProject.title}
                </h3>

                <p className="font-mono text-sm leading-relaxed text-[var(--color-muted-silver)]">
                  {selectedProject.description}
                </p>
              </div>

              <div className="space-y-4 border-t border-white/10 pt-6">
                {selectedProject.categories.length > 0 && (
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-muted-silver)]/60 mb-2">
                      Disciplines
                    </div>
                    <div className="font-mono text-xs text-white">
                      {selectedProject.categories.map((c) => c.name).join(" / ")}
                    </div>
                  </div>
                )}

                {selectedProject.technologies.length > 0 && (
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-muted-silver)]/60 mb-2">
                      Stack
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedProject.technologies.map((t) => (
                        <span
                          key={t.name}
                          className="text-[11px] font-mono uppercase tracking-widest border border-white/20 px-2.5 py-1 rounded-sm"
                        >
                          {t.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

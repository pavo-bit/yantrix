"use client";

import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Reveal } from "@/components/motion/Reveal";
import { springs } from "@/components/motion/springs";
import { getLenis } from "@/lib/scroll";
import { Project, ProjectCard } from "./ProjectCard";
import { initHorizontalScroll } from "../animations/horizontalScroll";

export function SelectedWorksClient({ projects }: { projects: Project[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    const cleanup = initHorizontalScroll(containerRef, wrapperRef, progressRef);
    return () => cleanup?.();
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    const opener = openerRef.current;
    getLenis()?.stop(); // hold the page still behind the dialog
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      getLenis()?.start();
      opener?.focus({ preventScroll: true });
    };
  }, [selectedProject]);

  return (
    <section
      id="selected-works"
      ref={containerRef}
      className="selected-works-section relative w-full h-screen flex flex-col rounded-t-[2.5rem] border-t border-white/20 bg-[radial-gradient(120%_70%_at_50%_0%,#1b2336_0%,#0a0e19_45%,#05070d_100%)] shadow-[0_-40px_80px_rgba(0,0,0,0.65)] text-[var(--color-electric-platinum)] overflow-hidden"
    >
      {/* Header */}
      <div className="relative z-20 px-6 md:px-12 pt-24">
        <Reveal>
          <h2 className="font-editorial text-5xl md:text-7xl font-light">
            SELECTED <span className="italic">WORKS</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="font-mono text-sm uppercase tracking-widest text-[var(--color-muted-silver)]">
            CMS Driven Gallery
          </div>
        </Reveal>
        <motion.div
          className="mt-3 h-px w-full origin-left bg-gradient-to-r from-white/40 via-white/15 to-transparent"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: false }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* Horizontal Scroll Wrapper */}
      <div className="flex-1 min-h-0 flex items-center">
        <div ref={wrapperRef} className="flex pl-2 pr-2 md:pl-8 md:pr-8">
          {projects.length > 0 ? (
            projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                index={index}
                project={project}
                onSelect={(picked) => {
                  openerRef.current = document.activeElement as HTMLElement | null;
                  setSelectedProject(picked);
                }}
              />
            ))
          ) : (
            <div className="font-mono p-12 text-[var(--color-muted-silver)] border border-white/10 rounded-sm bg-black/40 backdrop-blur-sm">
              No published projects available yet.
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-6 left-6 right-6 md:left-12 md:right-12 flex items-center gap-5 font-mono text-[11px] tracking-[0.2em] text-[var(--color-muted-silver)]">
        <div className="h-px flex-1 bg-white/15">
          <div ref={progressRef} className="silver-fill h-full w-full origin-left" style={{ transform: "scaleX(0)" }} />
        </div>
        {projects.length > 0 && <span>{String(projects.length).padStart(2, "0")} PROJECTS</span>}
      </div>

      {/* Project Detail Modal (portalled so it sits above the navbar) */}
      {typeof document !== "undefined" && createPortal(
      <AnimatePresence>
      {selectedProject && (
        <motion.div
          key="project-dialog"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-6 md:p-12"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
        >
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={springs.soft}
            className="relative w-full max-w-4xl max-h-full bg-[var(--color-deep-void)] text-[var(--color-electric-platinum)] border border-white/15 rounded-xl overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-72 md:h-auto min-h-[320px] bg-black">
              <Image
                unoptimized={!selectedProject.media[0]?.url.startsWith("https://images.unsplash.com/") && Boolean(selectedProject.media[0])}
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
                    {[selectedProject.client, selectedProject.year].filter(Boolean).join(" · ")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    autoFocus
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
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>,
      document.body
      )}
    </section>
  );
}

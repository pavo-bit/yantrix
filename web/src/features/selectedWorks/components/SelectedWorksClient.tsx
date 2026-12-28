"use client";

import { useRef, useEffect } from "react";
import { Project, ProjectCard } from "./ProjectCard";
import { initHorizontalScroll } from "../animations/horizontalScroll";

export function SelectedWorksClient({ projects }: { projects: Project[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cleanup = initHorizontalScroll(containerRef, wrapperRef);
    return () => cleanup?.();
  }, []);

  return (
    <section ref={containerRef} className="selected-works-section relative w-full h-screen bg-transparent text-[var(--color-deep-void)] overflow-hidden">
      
      {/* Title */}
      <div className="selected-works-title absolute top-[5%] left-12 z-20 text-gray-200/70">
        <h2 className="font-editorial text-5xl md:text-7xl font-light">
          SELECTED <span className="italic">WORKS</span>
        </h2>
      </div>

      {/* Subtitle & Divider */}
      <div className="selected-works-subtitle absolute top-[15%] left-12 z-20">
        <div className="font-mono text-sm uppercase tracking-widest text-[var(--color-muted-silver)]/80">
          CMS Driven Gallery
        </div>
      </div>
      <div className="editorial-divider absolute top-[18%] left-12 z-20 h-px bg-[var(--color-muted-silver)]/30 w-full" />

      {/* Horizontal Scroll Wrapper */}
      <div className="h-full flex items-center">
        <div ref={wrapperRef} className="flex pl-[20vw] pr-[20vw]">
          {projects.length > 0 ? (
            projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))
          ) : (
            <div className="font-mono p-12 opacity-50">No projects found. Did you seed the database?</div>
          )}
        </div>
      </div>
    </section>
  );
}

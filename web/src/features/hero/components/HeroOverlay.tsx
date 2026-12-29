"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function HeroOverlay() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    // Premium, heavy motion design
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        ".reveal-text",
        { y: "120%", opacity: 0 },
        {
          y: "0%",
          opacity: 1,
          duration: 2.5,
          ease: "power4.out",
          stagger: 0.15
        }
      )
        .fromTo(
          ".reveal-fade",
          { opacity: 0 },
          { opacity: 1, duration: 2, ease: "power2.out" },
          "-=1.8"
        )
        .fromTo(
          ".reveal-fade-late",
          { opacity: 0 },
          { opacity: 1, duration: 2, ease: "power2.out", stagger: 0.1 },
          "-=1.5"
        );

      // Subtle editorial scroll oscillation
      gsap.to(".scroll-indicator", {
        y: 3,
        duration: 3.5,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: 3
      });
    }, overlayRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={overlayRef} className="absolute inset-0 z-10 pointer-events-none">

      {/* Structural Header (Top Frame) */}
      <header className="absolute top-12 lg:top-16 left-12 lg:left-16 right-12 lg:right-16 grid grid-cols-12 gap-8 lg:gap-12 items-start font-mono reveal-fade">
        {/* Top Left: Studio Identity (Anchor) */}
        <div className="hero-metadata col-span-6 md:col-span-3 flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold tracking-[0.25em] text-white uppercase">STUDIO PLATFORM / 01</span>
          <span className="text-[11px] font-normal tracking-[0.15em] text-[var(--color-muted-silver)]/70 uppercase">Digital Excellence</span>
          <span className="text-[11px] font-normal tracking-[0.15em] text-[var(--color-muted-silver)]/40 uppercase">Creative Philosophy</span>
        </div>
        
        {/* Top Right: Editorial Index */}
        <div className="col-span-6 md:col-span-9 flex justify-end">
          <div className="flex flex-col gap-3 text-right pointer-events-auto">
            <span className="text-[11px] font-medium tracking-[0.3em] text-[var(--color-muted-silver)]/50 uppercase mb-3">INDEX</span>
            <button
              type="button"
              onClick={() => scrollToSection("hero")}
              className="text-right text-[13px] font-medium tracking-[0.2em] text-white uppercase transition-opacity duration-700 cursor-pointer"
            >
              01 — Hero
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("selected-works")}
              className="text-right text-[13px] font-medium tracking-[0.2em] text-[var(--color-muted-silver)]/60 uppercase hover:text-white transition-colors duration-700 cursor-pointer"
            >
              02 — Selected Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("capabilities")}
              className="text-right text-[13px] font-medium tracking-[0.2em] text-[var(--color-muted-silver)]/60 uppercase hover:text-white transition-colors duration-700 cursor-pointer"
            >
              03 — Capabilities
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("discovery")}
              className="text-right text-[13px] font-medium tracking-[0.2em] text-[var(--color-muted-silver)]/60 uppercase hover:text-white transition-colors duration-700 cursor-pointer"
            >
              04 — Discovery
            </button>
          </div>
        </div>
      </header>

      {/* Massive Asymmetric Typography (Center Locked) */}
      <div className="absolute inset-0 flex flex-col justify-center px-12 lg:px-16 pointer-events-none">
        <h1
          ref={headlineRef}
          className="hero-typography font-editorial text-[12vw] leading-[0.85] tracking-tighter text-white mix-blend-difference"
        >
          <div className="overflow-hidden pb-2">
            <span className="block reveal-text">TECHNICAL</span>
          </div>
          <div className="overflow-hidden pb-2 pl-[10vw]">
            <span className="block reveal-text italic text-[var(--color-muted-silver)]">EXCELLENCE</span>
          </div>
          <div className="overflow-hidden pb-2">
            <span className="block reveal-text">ENGINEERED.</span>
          </div>
        </h1>
      </div>

      {/* Architectural Information Rail (Bottom Frame) */}
      <footer className="absolute bottom-0 left-12 lg:left-16 right-12 lg:right-16 grid grid-cols-12 gap-8 lg:gap-12 items-end border-t border-[var(--color-muted-silver)]/15 pt-8 pb-10 font-mono mix-blend-difference">
        {/* STATUS */}
        <div className="col-span-6 md:col-span-3 flex flex-col gap-2.5 reveal-fade-late opacity-0">
          <span className="text-[12px] font-medium text-[var(--color-muted-silver)]/70 uppercase tracking-[0.25em]">STATUS</span>
          <span className="text-[16px] font-medium text-white uppercase tracking-[0.05em] leading-[1.4]">Available for<br />New Projects</span>
        </div>
        
        {/* DISCIPLINE */}
        <div className="col-span-6 md:col-span-3 flex flex-col gap-2.5 reveal-fade-late opacity-0">
          <span className="text-[12px] font-medium text-[var(--color-muted-silver)]/70 uppercase tracking-[0.25em]">DISCIPLINE</span>
          <span className="text-[16px] font-medium text-white uppercase tracking-[0.05em] leading-[1.4]">Spatial WebGL<br />AI Systems</span>
        </div>

        {/* LOCATION & YEAR */}
        <div className="col-span-6 md:col-span-3 flex flex-col gap-2.5 reveal-fade-late opacity-0">
          <span className="text-[12px] font-medium text-[var(--color-muted-silver)]/70 uppercase tracking-[0.25em]">LOCATION / YEAR</span>
          <span className="text-[16px] font-medium text-white uppercase tracking-[0.05em] leading-[1.4]">Global Remote<br />2026</span>
        </div>

        {/* SCROLL INDICATOR */}
        <div className="col-span-6 md:col-span-3 flex flex-col gap-2.5 items-end text-right reveal-fade-late opacity-0 pointer-events-auto">
          <span className="text-[12px] font-medium text-[var(--color-muted-silver)]/70 uppercase tracking-[0.25em]">SCROLL</span>
          <button
            type="button"
            onClick={() => scrollToSection("selected-works")}
            className="text-[16px] font-medium text-white uppercase tracking-[0.05em] scroll-indicator cursor-pointer hover:text-[var(--color-electric-cyan)] transition-colors"
          >
            Explore ↓
          </button>
        </div>
      </footer>
      
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { scrollToSection } from "@/lib/scroll";

export function HeroOverlay() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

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
          duration: 1.6,
          ease: "power4.out",
          stagger: 0.14,
          delay: 0.2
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
      <header className="absolute top-28 left-6 md:left-12 lg:left-16 right-6 md:right-12 lg:right-16 grid grid-cols-12 gap-8 lg:gap-12 items-start font-mono reveal-fade">
        {/* Top Left: Studio Identity (Anchor) */}
        <div className="hero-metadata col-span-6 md:col-span-3 flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold tracking-[0.25em] text-white uppercase">YANTRIX / 01</span>
          <span className="text-[11px] font-normal tracking-[0.15em] text-[var(--color-muted-silver)]/70 uppercase">Digital Excellence</span>
          <span className="text-[11px] font-normal tracking-[0.15em] text-[var(--color-muted-silver)]/40 uppercase">Creative Philosophy</span>
        </div>
      </header>

      {/* Massive Asymmetric Typography (Center Locked) */}
      <div className="absolute inset-0 flex flex-col justify-center px-6 md:px-12 lg:px-16 pointer-events-none">
        <h1
          ref={headlineRef}
          className="hero-typography font-editorial text-[12vw] leading-[0.85] tracking-tighter text-white mix-blend-difference"
        >
          <div className="overflow-hidden pb-2">
            <span className="block reveal-text"><span className="exit-line block">TECHNICAL</span></span>
          </div>
          <div className="overflow-hidden pb-2 pl-[10vw]">
            <span className="block reveal-text italic text-[var(--color-muted-silver)]"><span className="exit-line block">EXCELLENCE</span></span>
          </div>
          <div className="overflow-hidden pb-2">
            <span className="block reveal-text"><span className="exit-line block">ENGINEERED.</span></span>
          </div>
        </h1>
      </div>

      {/* Architectural Information Rail (Bottom Frame) */}
      <footer className="hero-rail absolute bottom-0 left-6 md:left-12 lg:left-16 right-6 md:right-12 lg:right-16 grid grid-cols-12 gap-8 lg:gap-12 items-end border-t border-[var(--color-muted-silver)]/15 pt-8 pb-10 font-mono mix-blend-difference">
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

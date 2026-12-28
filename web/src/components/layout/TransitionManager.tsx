"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { useTransitionStore } from "@/store/useTransitionStore";

gsap.registerPlugin(ScrollTrigger);

export function TransitionManager({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const setProgress = useTransitionStore((state) => state.setProgress);
  const setHeroActive = useTransitionStore((state) => state.setHeroActive);

  useEffect(() => {
    if (!containerRef.current || !bgRef.current) return;

    // Reset state on mount
    setHeroActive(true);

    const ctx = gsap.context(() => {
      
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "+=350%", // Extended transition zone for 11-step cinematic flow
          scrub: 1, 
          pin: true,
          pinSpacing: false,
          onUpdate: (self) => {
            setProgress(self.progress);
            
            // Scene Ownership Rules: Hero is strictly deactivated at 55%
            if (self.progress > 0.55) {
              setHeroActive(false);
            } else {
              setHeroActive(true);
            }
          }
        }
      });

      // --- HERO EXIT PHASE (0% - 35%) ---
      // Typography departs gracefully while the camera pushes
      tl.to(".hero-typography", {
        y: "-=100", 
        filter: "blur(12px)", 
        opacity: 0,
        letterSpacing: "0.1em",
        ease: "power3.out",
        duration: 0.20 // Maps to 0.15 - 0.35 in timeline space
      }, 0.15);

      tl.to(".hero-metadata, .scroll-indicator", {
        opacity: 0,
        ease: "power2.out",
        duration: 0.20
      }, 0.15);

      // --- THE VOID & TRANSITION PHASE (35% - 55%) ---
      // The camera pushes completely through the sculpture in WebGL (handled in HeroCamera)
      // We hit the abstract void.

      // --- ENVIRONMENT SHIFT PHASE (55% - 65%) ---
      // Background Color Interpolation (Deep Black -> Charcoal -> Neutral -> Editorial White)
      tl.to(bgRef.current, { backgroundColor: "#1A1A1A", ease: "none", duration: 0.03 }, 0.55);
      tl.to(bgRef.current, { backgroundColor: "#E8E6E1", ease: "none", duration: 0.03 }, 0.58);
      tl.to(bgRef.current, { backgroundColor: "#F5F4F1", ease: "none", duration: 0.04 }, 0.61);

      // --- GALLERY DISCOVERY PHASE (65% - 100%) ---
      // Elements exist natively in the DOM and slide up over the pinned Hero (pinSpacing: false).
      // We apply subtle parallax to make them feel premium and heavy.
      
      tl.to(".selected-works-title",
        { y: -30, ease: "none", duration: 0.35 },
        0.65
      );

      tl.to(".selected-works-subtitle, .editorial-divider",
        { y: -20, ease: "none", duration: 0.30 },
        0.70
      );

      tl.to(".project-card",
        { y: -40, stagger: 0.05, ease: "none", duration: 0.25 },
        0.75
      );

    }, containerRef);

    return () => ctx.revert();
  }, [setProgress, setHeroActive]);

  return (
    <div ref={containerRef} className="relative w-full">
      <div 
        ref={bgRef} 
        className="fixed inset-0 z-[-1] pointer-events-none"
        style={{ backgroundColor: "#050505" }} // Starts at Deep Black
      />
      {children}
    </div>
  );
}

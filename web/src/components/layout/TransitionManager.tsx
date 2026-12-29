"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { useTransitionStore } from "@/store/useTransitionStore";

gsap.registerPlugin(ScrollTrigger);

export function TransitionManager({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const setProgress = useTransitionStore((state) => state.setProgress);
  const setHeroActive = useTransitionStore((state) => state.setHeroActive);

  useEffect(() => {
    if (!containerRef.current) return;

    // Reset state on mount
    setHeroActive(true);

    const ctx = gsap.context(() => {
      // The hero stays pinned for one screen while the gallery slides up over it.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "+=100%",
          scrub: 0.6,
          pin: true,
          pinSpacing: false,
          onUpdate: (self) => {
            setProgress(self.progress);
            setHeroActive(self.progress < 0.98);
          },
        },
      });

      // Depth: the whole hero steps back and dims
      tl.to(".hero-frame", { scale: 0.9, borderRadius: 40, ease: "power1.inOut", duration: 1 }, 0);
      tl.to(".hero-shade", { opacity: 0.75, ease: "power1.in", duration: 1 }, 0);
      // Headline leaves line by line through its own masks, crisp rather than blurred
      tl.to(".exit-line", { yPercent: -115, ease: "power2.in", stagger: 0.07, duration: 0.45 }, 0.04);
      tl.to(".hero-rail, .hero-metadata", { y: -24, opacity: 0, ease: "power1.in", duration: 0.3 }, 0.02);
      tl.to(".hero-canvas", { yPercent: -8, ease: "none", duration: 1 }, 0);
    }, containerRef);

    return () => ctx.revert();
  }, [setProgress, setHeroActive]);

  return (
    <div ref={containerRef} className="relative w-full">
      {children}
    </div>
  );
}

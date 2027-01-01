"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "./MotionContext";

/**
 * Quiet section/card entrance: 450ms, 16px rise with fade, once only.
 * Animates only transform and opacity.
 */
export function SectionReveal({
  children,
  className = "",
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const { paused, tier } = useMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (paused || tier === "C" || shown || !ref.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [paused, tier, shown]);

  const visible = shown || paused || tier === "C";

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translate3d(0, 0, 0)" : "translate3d(0, 16px, 0)",
        transition:
          paused || tier === "C"
            ? "none"
            : `transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1) ${delayMs}ms, opacity 450ms cubic-bezier(0.2, 0.8, 0.2, 1) ${delayMs}ms`,
      }}
    >
      {children}
    </div>
  );
}

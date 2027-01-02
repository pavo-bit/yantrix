"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "./MotionContext";

/**
 * Quiet section/card entrance: 450ms, 16px rise with fade, once only.
 * Visible by default in SSR so content is always readable with JavaScript off or slow.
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
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || paused || tier === "C") return;

    // Only animate elements that start below the initial viewport
    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.95) return;

    const raf = window.requestAnimationFrame(() => {
      setHidden(true);
    });

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHidden(false);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);

    return () => {
      window.cancelAnimationFrame(raf);
      obs.disconnect();
    };
  }, [paused, tier]);

  const isVisible = !hidden || paused || tier === "C";

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translate3d(0, 0, 0)" : "translate3d(0, 16px, 0)",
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

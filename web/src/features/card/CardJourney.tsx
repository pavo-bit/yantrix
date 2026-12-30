"use client";

import { useEffect, useRef } from "react";
import { SPRING_TRAVEL, stepSpring } from "./springs";
import { useMotion } from "./MotionContext";

const SLOT_ORDER = ["hero", "services", "erp", "work", "process", "about", "faq", "contact"] as const;

/**
 * Decorative travelling silver card on desktop (Tier A).
 * Holds still during the first and last 20% of each section transition and travels in the middle 60%.
 * Disabled under 768px, when paused, or with prefers-reduced-motion.
 */
export function CardJourney() {
  const { tier, paused, isDesktop } = useMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDesktop || paused || tier !== "A") return;

    const el = cardRef.current;
    if (!el) return;

    const xState = { x: 0, v: 0 };
    const yState = { x: 0, v: 0 };
    const sState = { x: 1, v: 0 };
    const bState = { x: 0, v: 0 };
    let targetX = 0;
    let targetY = 0;
    let targetScale = 1;
    let targetBank = 0;
    let targetOpacity = 0;
    let rafId: number | null = null;
    let lastTime = performance.now();

    const computeTarget = () => {
      const slots = SLOT_ORDER.map((name) =>
        document.querySelector<HTMLElement>(`[data-card-slot="${name}"]`)
      ).filter((s): s is HTMLElement => Boolean(s));

      if (slots.length < 2) return;

      const vh = window.innerHeight;
      const anchorY = vh * 0.38;

      let activeIdx = 0;
      for (let i = 0; i < slots.length; i++) {
        const rect = slots[i].getBoundingClientRect();
        if (rect.top <= anchorY) activeIdx = i;
      }

      const nextIdx = Math.min(slots.length - 1, activeIdx + 1);
      const curr = slots[activeIdx].getBoundingClientRect();
      const next = slots[nextIdx].getBoundingClientRect();

      const span = Math.max(1, next.top - curr.top);
      const rawProgress = Math.max(0, Math.min(1, (anchorY - curr.top) / span));

      // Hold still for first 20% and last 20%; travel in middle 60%
      let travel = 0;
      if (rawProgress > 0.2 && rawProgress < 0.8) {
        travel = (rawProgress - 0.2) / 0.6;
      } else if (rawProgress >= 0.8) {
        travel = 1;
      }

      const currCx = curr.left + curr.width / 2;
      const currCy = curr.top + curr.height / 2;
      const nextCx = next.left + next.width / 2;
      const nextCy = next.top + next.height / 2;

      targetX = currCx + (nextCx - currCx) * travel - 140;
      targetY = currCy + (nextCy - currCy) * travel - 90;

      const isMoving = travel > 0.02 && travel < 0.98 && activeIdx !== nextIdx;
      targetOpacity = isMoving ? 0.55 : 0;
      targetScale = isMoving ? 1.03 : 1;
      targetBank = isMoving ? Math.max(-10, Math.min(10, (nextCx - currCx) * 0.015)) : 0;
    };

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const sx = stepSpring(xState, targetX, SPRING_TRAVEL, dt);
      const sy = stepSpring(yState, targetY, SPRING_TRAVEL, dt);
      const ss = stepSpring(sState, targetScale, SPRING_TRAVEL, dt);
      const sb = stepSpring(bState, targetBank, SPRING_TRAVEL, dt);

      el.style.transform = `translate3d(${xState.x.toFixed(1)}px, ${yState.x.toFixed(1)}px, 0) scale(${sState.x.toFixed(3)}) rotateZ(${bState.x.toFixed(2)}deg)`;
      el.style.opacity = String(targetOpacity);

      if (sx && sy && ss && sb && targetOpacity === 0) {
        rafId = null;
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      computeTarget();
      if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    computeTarget();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isDesktop, paused, tier]);

  if (!isDesktop || paused || tier !== "A") return null;

  return (
    <div
      ref={cardRef}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-10 h-[180px] w-[280px] rounded-[26px] border border-[#D6DEEC]/30 bg-[#0B0F1A]/70 shadow-2xl opacity-0 transition-opacity duration-200"
    >
      <div className="m-[14px] h-[calc(100%-28px)] rounded-[16px] border border-[#D6DEEC]/20" />
    </div>
  );
}

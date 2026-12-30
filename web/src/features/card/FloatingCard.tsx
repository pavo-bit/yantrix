"use client";

import { useEffect, useRef, useState } from "react";
import { createCardShader, type CardShaderRenderer } from "./pbrShader";
import { SPRING_TILT, stepSpring } from "./springs";
import { useMotion } from "./MotionContext";

type FloatingCardProps = {
  children: React.ReactNode;
  className?: string;
  levitateIndex?: 0 | 1 | 2;
  enableShader?: boolean;
  onClick?: () => void;
};

/**
 * Three nested motion layers:
 * 1. Travel / placement (outer)
 * 2. Levitation (middle CSS 6s, 2s staggered offsets)
 * 3. Pointer tilt (inner, max 8deg, fixed 1/120s spring)
 */
export function FloatingCard({
  children,
  className = "",
  levitateIndex = 0,
  enableShader = false,
  onClick,
}: FloatingCardProps) {
  const { tier, paused, isTouch } = useMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shaderRef = useRef<CardShaderRenderer | null>(null);
  const [shaderFailed, setShaderFailed] = useState(false);
  const [swept, setSwept] = useState(false);

  const springX = useRef({ x: 0, v: 0 });
  const springY = useRef({ x: 0, v: 0 });
  const targetRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);

  const useWebGL = enableShader && tier === "A" && !shaderFailed;

  // Defer WebGL shader until after first paint; CSS card shows immediately
  useEffect(() => {
    if (!useWebGL || !canvasRef.current || !outerRef.current) return;
    let cancelled = false;
    let ro: ResizeObserver | null = null;

    const mount = () => {
      if (cancelled || !canvasRef.current || !outerRef.current) return;
      const renderer = createCardShader(canvasRef.current, () => setShaderFailed(true));
      if (!renderer) {
        setShaderFailed(true);
        return;
      }
      shaderRef.current = renderer;
      const rect = outerRef.current.getBoundingClientRect();
      renderer.resize(rect.width, rect.height);
      renderer.draw(springX.current.x, springY.current.x);

      ro = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry && shaderRef.current) {
          shaderRef.current.resize(entry.contentRect.width, entry.contentRect.height);
          shaderRef.current.draw(springX.current.x, springY.current.x);
        }
      });
      ro.observe(outerRef.current);
    };

    const id = window.requestAnimationFrame(mount);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(id);
      ro?.disconnect();
      shaderRef.current?.dispose();
      shaderRef.current = null;
    };
  }, [useWebGL]);

  // Touch devices: play light sweep once on entrance
  useEffect(() => {
    if (!isTouch || paused || swept || !outerRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSwept(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(outerRef.current);
    return () => obs.disconnect();
  }, [isTouch, paused, swept]);

  const startTiltLoop = () => {
    if (rafRef.current !== null || paused || isTouch || tier === "C") return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      const settledX = stepSpring(springX.current, targetRef.current.x, SPRING_TILT, dt);
      const settledY = stepSpring(springY.current, targetRef.current.y, SPRING_TILT, dt);

      if (tiltRef.current) {
        tiltRef.current.style.transform = `perspective(1100px) rotateX(${springX.current.x.toFixed(3)}deg) rotateY(${springY.current.x.toFixed(3)}deg)`;
      }
      if (shaderRef.current) {
        shaderRef.current.draw(springX.current.x, springY.current.x);
      }

      if (settledX && settledY) {
        rafRef.current = null;
      } else {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || paused || isTouch || tier === "C") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    // Maximum 8 degrees
    targetRef.current = {
      x: (0.5 - py) * 16,
      y: (px - 0.5) * 16,
    };
    startTiltLoop();
  };

  const onPointerLeave = () => {
    targetRef.current = { x: 0, y: 0 };
    startTiltLoop();
  };

  const levitateClass = paused || tier === "C" ? "" : `levitate-${levitateIndex}`;

  return (
    <div
      ref={outerRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
      className={`relative ${className}`}
    >
      {/* Contact shadow (separate element below card) */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-5 left-6 right-6 h-8 rounded-full bg-black/75 blur-xl opacity-75"
      />

      {/* Middle layer: Levitation */}
      <div className={levitateClass}>
        {/* Inner layer: Pointer tilt */}
        <div
          ref={tiltRef}
          className="yantrix-card-surface relative overflow-hidden p-[14px] transition-transform duration-150 active:scale-[0.98]"
        >
          {useWebGL && (
            <canvas
              ref={canvasRef}
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          )}

          {isTouch && swept && !paused && (
            <div
              aria-hidden
              className="touch-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
          )}

          {/* Inset silver hairline frame 14px inside edge + real HTML content */}
          <div className="yantrix-card-inset relative z-10 p-6 md:p-7">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

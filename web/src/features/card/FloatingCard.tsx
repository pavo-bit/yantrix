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
 * 1. Outer container
 * 2. Levitation (hero & service cards only, 6px over 6s)
 * 3. Pointer tilt (mouse only, 5deg max, fixed 1/120s spring)
 */
export function FloatingCard({
  children,
  className = "",
  levitateIndex,
  enableShader = false,
  onClick,
}: FloatingCardProps) {
  const { tier, paused, isTouch } = useMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shaderRef = useRef<CardShaderRenderer | null>(null);
  const [shaderFailed, setShaderFailed] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);
  const [swept, setSwept] = useState(false);

  const springX = useRef({ x: 0, v: 0 });
  const springY = useRef({ x: 0, v: 0 });
  const targetRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);

  // Create WebGL only near the screen; CSS cards on phones, Save-Data, or context loss
  useEffect(() => {
    if (!enableShader || !outerRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => setNearViewport(entry.isIntersecting),
      { rootMargin: "200px" }
    );
    obs.observe(outerRef.current);
    return () => obs.disconnect();
  }, [enableShader]);

  const useWebGL = enableShader && nearViewport && tier === "A" && !shaderFailed;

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
    // Maximum 5 degrees
    targetRef.current = {
      x: (0.5 - py) * 10,
      y: (px - 0.5) * 10,
    };
    startTiltLoop();
  };

  const onPointerLeave = () => {
    targetRef.current = { x: 0, y: 0 };
    startTiltLoop();
  };

  const levitateClass =
    levitateIndex !== undefined && !paused && tier !== "C" ? `levitate-${levitateIndex}` : "";

  return (
    <div
      ref={outerRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={onClick}
      className={`relative ${className}`}
    >
      {/* Contact shadow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-4 left-6 right-6 h-8 rounded-full bg-black/75 blur-xl opacity-75"
      />

      <div className={levitateClass}>
        <div
          ref={tiltRef}
          className="yantrix-card-surface relative overflow-hidden p-[16px] transition-transform duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] active:scale-[0.98]"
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

          <div className="yantrix-card-inset relative z-10 p-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

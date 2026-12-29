"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { GlassTorus } from "../objects/GlassTorus";
import { HeroCamera } from "../camera/HeroCamera";
import { HeroLights } from "../lighting/HeroLights";
import { useTransitionStore } from "@/store/useTransitionStore";
import {
  useDocumentVisible,
  useIsDesktop,
  usePrefersReducedMotion,
  useWebGLSupported,
} from "../utils/webgl";

export function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  const webglSupported = useWebGLSupported();
  const isHeroActive = useTransitionStore((state) => state.isHeroActive);
  const isDesktop = useIsDesktop();
  const docVisible = useDocumentVisible();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: "100px" }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cleanupRef.current?.();
    };
  }, []);

  const shouldRenderCanvas = isDesktop && webglSupported && !contextLost;
  const shouldAnimate =
    shouldRenderCanvas && isVisible && isHeroActive && docVisible && !reducedMotion;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="hero-scene"
      data-webgl-active={shouldRenderCanvas ? "true" : "false"}
      className={`pointer-events-none absolute inset-0 z-0 w-full h-full ${
        !isHeroActive ? "opacity-80" : "opacity-100"
      } transition-opacity duration-300`}
      style={{
        background:
          "radial-gradient(ellipse 75% 55% at 68% 45%, rgba(197, 203, 211, 0.09) 0%, rgba(7, 7, 10, 0) 68%)",
      }}
    >
      {shouldRenderCanvas ? (
        <Canvas
          frameloop={shouldAnimate ? "always" : "demand"}
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener("webglcontextlost", onLost);
            canvas.addEventListener("webglcontextrestored", onRestored);
            cleanupRef.current = () => {
              canvas.removeEventListener("webglcontextlost", onLost);
              canvas.removeEventListener("webglcontextrestored", onRestored);
            };
          }}
        >
          <Suspense fallback={null}>
            <HeroCamera />
            <HeroLights />
            <GlassTorus />
          </Suspense>
        </Canvas>
      ) : (
        <div
          data-testid="hero-webgl-fallback"
          className="absolute right-[8%] top-1/2 -translate-y-1/2 hidden md:block w-72 h-72 rounded-full border border-[#C5CBD3]/15"
          style={{
            background:
              "radial-gradient(circle at 35% 35%, rgba(244, 246, 249, 0.12), rgba(15, 16, 20, 0.2) 60%, transparent 75%)",
          }}
        />
      )}
    </div>
  );
}

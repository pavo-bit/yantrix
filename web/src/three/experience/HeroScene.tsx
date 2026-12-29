"use client";

import { Canvas } from "@react-three/fiber";
import { GlassTorus } from "../objects/GlassTorus";
import { HeroCamera } from "../camera/HeroCamera";
import { HeroLights } from "../lighting/HeroLights";
import { Suspense, useState, useRef, useEffect } from "react";
import { WebGLTracker } from "@/components/debug/WebGLTracker";
import { useTransitionStore } from "@/store/useTransitionStore";

export function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const isHeroActive = useTransitionStore((state) => state.isHeroActive);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: "100px" }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // When inactive, we disable pointer events to transfer interaction ownership, 
  // but we DO NOT force opacity to 0. The scene gracefully exits the frustum natively.
  return (
    <div 
      ref={containerRef} 
      className={`absolute inset-0 z-0 w-full h-full ${!isHeroActive ? 'pointer-events-none' : ''}`}
      style={{ 
        background: `
          radial-gradient(circle at 80% 20%, rgba(6, 182, 212, 0.03) 0%, transparent 40%),
          radial-gradient(circle at 20% 80%, rgba(124, 58, 237, 0.03) 0%, transparent 40%),
          radial-gradient(circle at 50% 50%, #111116 0%, #030304 80%)
        `
      }}
    >
      <Canvas frameloop={(isVisible && isHeroActive) ? "always" : "demand"} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <Suspense fallback={null}>
          <WebGLTracker sceneName="Hero" showPerf={true} />
          <HeroCamera />
          <HeroLights />
          <GlassTorus />
        </Suspense>
      </Canvas>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { usePerformanceStore } from "@/store/usePerformanceStore";

export function PerformanceManager() {
  const setQualityTier = usePerformanceStore((state) => state.setQualityTier);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(0);
  const fpsHistoryRef = useRef<number[]>([]);

  useEffect(() => {
    lastTimeRef.current = performance.now();
    let animationFrameId: number;

    const checkPerformance = (time: number) => {
      frameCountRef.current++;
      
      // Calculate FPS every second
      if (time - lastTimeRef.current >= 1000) {
        const fps = Math.round((frameCountRef.current * 1000) / (time - lastTimeRef.current));
        fpsHistoryRef.current.push(fps);
        
        // Keep last 5 seconds of history
        if (fpsHistoryRef.current.length > 5) {
          fpsHistoryRef.current.shift();
        }

        // Evaluate average FPS over the last 5 seconds
        if (fpsHistoryRef.current.length === 5) {
          const avgFps = fpsHistoryRef.current.reduce((a, b) => a + b, 0) / 5;
          
          if (avgFps < 30) {
            setQualityTier("low");
          } else if (avgFps < 50) {
            setQualityTier("medium");
          } else if (avgFps >= 55) {
            setQualityTier("high");
          }
        }

        frameCountRef.current = 0;
        lastTimeRef.current = time;
      }

      animationFrameId = requestAnimationFrame(checkPerformance);
    };

    animationFrameId = requestAnimationFrame(checkPerformance);

    return () => cancelAnimationFrame(animationFrameId);
  }, [setQualityTier]);

  return null; // Silent global manager
}

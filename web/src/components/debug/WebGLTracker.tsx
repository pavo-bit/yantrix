"use client";

import { useEffect } from "react";
import { usePerformanceStore } from "@/store/usePerformanceStore";

interface WebGLTrackerProps {
  sceneName: string;
  showPerf?: boolean;
}

export function WebGLTracker({ sceneName, showPerf = true }: WebGLTrackerProps) {
  const { registerScene, unregisterScene } = usePerformanceStore();

  useEffect(() => {
    registerScene(sceneName);
    return () => {
      unregisterScene(sceneName);
    };
  }, [sceneName, registerScene, unregisterScene]);

  // r3f-perf causes critical render loop crashes when used alongside frameloop="demand" in production.
  // We completely bypass it here for stability.
  return null;
}

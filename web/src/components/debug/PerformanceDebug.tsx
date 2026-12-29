"use client";

import { usePerformanceStore } from "@/store/usePerformanceStore";

export function PerformanceDebug() {
  const { activeScenes, qualityTier } = usePerformanceStore();

  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] pointer-events-none">
      <div className="bg-black/80 backdrop-blur-md border border-white/10 rounded-lg p-4 font-mono text-xs text-white shadow-xl min-w-[200px]">
        <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/20">
          <span className="uppercase tracking-widest text-white/50">Debug Mode</span>
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-white/60">Quality Tier:</span>
            <span className="text-cyan-400 uppercase">{qualityTier}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-white/60">Active Scenes:</span>
            <span className="text-yellow-400">{activeScenes.length}</span>
          </div>

          <div className="mt-2 pt-2 border-t border-white/10">
            <span className="text-white/60 block mb-1">Loaded Scenes:</span>
            {activeScenes.length === 0 ? (
              <span className="text-white/30 text-[10px]">None</span>
            ) : (
              <ul className="text-[10px] space-y-1">
                {activeScenes.map((scene) => (
                  <li key={scene} className="text-white/80">• {scene}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

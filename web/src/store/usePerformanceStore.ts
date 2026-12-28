import { create } from "zustand";

interface SceneStats {
  drawCalls: number;
  triangles: number;
  textures: number;
  geometries: number;
  shaders: number;
}

interface PerformanceState {
  activeScenes: string[];
  sceneStats: Record<string, SceneStats>;
  qualityTier: "high" | "medium" | "low";
  setQualityTier: (tier: "high" | "medium" | "low") => void;
  registerScene: (sceneName: string) => void;
  unregisterScene: (sceneName: string) => void;
  updateSceneStats: (sceneName: string, stats: SceneStats) => void;
}

export const usePerformanceStore = create<PerformanceState>((set) => ({
  activeScenes: [],
  sceneStats: {},
  qualityTier: "high",

  setQualityTier: (tier) => set({ qualityTier: tier }),

  registerScene: (sceneName) =>
    set((state) => ({
      activeScenes: state.activeScenes.includes(sceneName)
        ? state.activeScenes
        : [...state.activeScenes, sceneName],
    })),

  unregisterScene: (sceneName) =>
    set((state) => {
      const newStats = { ...state.sceneStats };
      delete newStats[sceneName];
      return {
        activeScenes: state.activeScenes.filter((name) => name !== sceneName),
        sceneStats: newStats,
      };
    }),

  updateSceneStats: (sceneName, stats) =>
    set((state) => ({
      sceneStats: {
        ...state.sceneStats,
        [sceneName]: stats,
      },
    })),
}));

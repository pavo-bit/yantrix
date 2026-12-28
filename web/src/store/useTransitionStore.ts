import { create } from 'zustand';

interface TransitionState {
  progress: number;
  setProgress: (progress: number) => void;
  isHeroActive: boolean;
  setHeroActive: (active: boolean) => void;
}

export const useTransitionStore = create<TransitionState>((set) => ({
  progress: 0,
  setProgress: (progress) => set({ progress }),
  isHeroActive: true,
  setHeroActive: (active) => set({ isHeroActive: active }),
}));

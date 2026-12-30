"use client";

import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";

export type RenderTier = "A" | "B" | "C";
export type ServiceChoice = "ERP" | "Website" | "Custom Software" | "Not sure";

type MotionContextValue = {
  tier: RenderTier;
  paused: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  tabVisible: boolean;
  togglePaused: () => void;
  selectedService: ServiceChoice;
  setSelectedService: (service: ServiceChoice) => void;
  selectServiceForEnquiry: (service: ServiceChoice) => void;
};

const MotionContext = createContext<MotionContextValue>({
  tier: "C",
  paused: false,
  isDesktop: true,
  isTouch: false,
  tabVisible: true,
  togglePaused: () => {},
  selectedService: "ERP",
  setSelectedService: () => {},
  selectServiceForEnquiry: () => {},
});

const PAUSE_KEY = "yantrix_motion_paused";
const pauseListeners = new Set<() => void>();

function subscribePause(cb: () => void) {
  pauseListeners.add(cb);
  return () => pauseListeners.delete(cb);
}

function getPauseSnapshot() {
  return window.localStorage.getItem(PAUSE_KEY) === "true";
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const userPaused = useSyncExternalStore(subscribePause, getPauseSnapshot, () => false);
  const [env, setEnv] = useState({
    reducedMotion: false,
    isDesktop: true,
    isTouch: false,
    saveData: false,
    webglReady: false,
    tabVisible: true,
  });
  const [selectedService, setSelectedService] = useState<ServiceChoice>("ERP");

  useEffect(() => {
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqDesktop = window.matchMedia("(min-width: 768px)");
    const mqTouch = window.matchMedia("(pointer: coarse)");

    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const saveData = Boolean(
      nav.connection?.saveData ||
        nav.connection?.effectiveType === "slow-2g" ||
        nav.connection?.effectiveType === "2g"
    );

    let webglReady = false;
    try {
      const probe = document.createElement("canvas");
      webglReady = Boolean(probe.getContext("webgl") || probe.getContext("experimental-webgl"));
    } catch {
      webglReady = false;
    }

    const update = () => {
      setEnv({
        reducedMotion: mqReduce.matches,
        isDesktop: mqDesktop.matches,
        isTouch: mqTouch.matches,
        saveData,
        webglReady,
        tabVisible: document.visibilityState === "visible",
      });
    };

    const rafId = window.requestAnimationFrame(update);
    mqReduce.addEventListener("change", update);
    mqDesktop.addEventListener("change", update);
    mqTouch.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);

    return () => {
      window.cancelAnimationFrame(rafId);
      mqReduce.removeEventListener("change", update);
      mqDesktop.removeEventListener("change", update);
      mqTouch.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-motion-paused", userPaused ? "true" : "false");
  }, [userPaused]);

  const togglePaused = useCallback(() => {
    const next = !getPauseSnapshot();
    window.localStorage.setItem(PAUSE_KEY, String(next));
    pauseListeners.forEach((cb) => cb());
  }, []);

  const selectServiceForEnquiry = useCallback(
    (service: ServiceChoice) => {
      setSelectedService(service);
      const target = document.getElementById("contact");
      target?.scrollIntoView({ behavior: env.reducedMotion || userPaused ? "auto" : "smooth" });
    },
    [env.reducedMotion, userPaused]
  );

  let tier: RenderTier = "C";
  if (!userPaused && !env.reducedMotion) {
    tier = env.isDesktop && env.webglReady && !env.saveData ? "A" : "B";
  }

  return (
    <MotionContext.Provider
      value={{
        tier,
        paused: userPaused || env.reducedMotion || !env.tabVisible,
        isDesktop: env.isDesktop,
        isTouch: env.isTouch,
        tabVisible: env.tabVisible,
        togglePaused,
        selectedService,
        setSelectedService,
        selectServiceForEnquiry,
      }}
    >
      {children}
    </MotionContext.Provider>
  );
}

export const useMotion = () => useContext(MotionContext);

"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Checks if WebGL rendering is available in the current browser.
 */
export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Tracks the user's prefers-reduced-motion media query.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

/**
 * Tracks whether the viewport is desktop-sized (>= 768px) for progressive WebGL.
 */
export function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

/**
 * Tracks document visibility so WebGL frameloops pause when tab is hidden.
 */
export function useDocumentVisible(): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onChange = () => setVisible(document.visibilityState === "visible");
    onChange();
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  return visible;
}

const emptySubscribe = () => () => {};

/**
 * SSR-safe hook to check if WebGL rendering is available in the browser.
 */
export function useWebGLSupported(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => isWebGLAvailable(),
    () => false
  );
}

/**
 * Generates a local procedural environment texture using RoomEnvironment
 * so refraction/reflection materials never depend on remote HDRI CDNs.
 */
export function useLocalEnvMap(): THREE.Texture | null {
  const { gl } = useThree();

  const resources = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const renderTarget = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    return renderTarget;
  }, [gl]);

  useEffect(() => {
    return () => {
      resources.dispose();
    };
  }, [resources]);

  return resources.texture;
}

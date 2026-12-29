"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useTransitionStore } from "@/store/useTransitionStore";
import { usePrefersReducedMotion } from "../utils/webgl";

export function HeroCamera() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const reducedMotion = usePrefersReducedMotion();

  useFrame((state) => {
    if (!cameraRef.current) return;

    const progress = useTransitionStore.getState().progress;
    const targetX = reducedMotion ? 0 : state.pointer.x * 0.45;
    const targetY = reducedMotion
      ? 0
      : state.pointer.y * 0.45 + Math.sin(state.clock.elapsedTime * 0.3) * 0.08;

    let moveProgress = 0;
    if (progress > 0.15) {
      moveProgress = Math.min((progress - 0.15) / 0.35, 1);
    }
    const targetZ = THREE.MathUtils.lerp(10, -4, moveProgress);

    cameraRef.current.position.x = THREE.MathUtils.lerp(
      cameraRef.current.position.x,
      targetX,
      0.03
    );
    cameraRef.current.position.y = THREE.MathUtils.lerp(
      cameraRef.current.position.y,
      targetY,
      0.03
    );
    cameraRef.current.position.z = THREE.MathUtils.lerp(
      cameraRef.current.position.z,
      targetZ,
      0.05
    );

    cameraRef.current.lookAt(1.6, 0, 0);
  });

  return (
    <PerspectiveCamera
      ref={cameraRef}
      makeDefault
      position={[0, 0, 10]}
      fov={30}
    />
  );
}

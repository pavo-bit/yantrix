"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useTransitionStore } from "@/store/useTransitionStore";

export function HeroLights() {
  const ambientRef = useRef<THREE.AmbientLight>(null);

  useFrame(() => {
    if (!ambientRef.current) return;
    const progress = useTransitionStore.getState().progress;
    const targetIntensity = THREE.MathUtils.lerp(0.35, 0.55, progress);
    ambientRef.current.intensity = THREE.MathUtils.lerp(
      ambientRef.current.intensity,
      targetIntensity,
      0.05
    );
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.35} />
      <directionalLight position={[-5, 5, 5]} intensity={2.2} color="#F4F6F9" />
      <spotLight
        position={[5, 2, -5]}
        intensity={3.5}
        color="#C5CBD3"
        angle={0.5}
        penumbra={0.3}
      />
      <directionalLight position={[0, -5, 2]} intensity={1.1} color="#8F96A1" />
    </>
  );
}

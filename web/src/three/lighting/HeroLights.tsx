"use client";

import { Environment } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useTransitionStore } from "@/store/useTransitionStore";

export function HeroLights() {
  const ambientRef = useRef<THREE.AmbientLight>(null);

  useFrame(() => {
    if (ambientRef.current) {
      const progress = useTransitionStore.getState().progress;
      // Interpolate ambient light from 0.2 (dark) up to 2.0 (bright) as background turns white
      const targetIntensity = THREE.MathUtils.lerp(0.2, 2.0, progress);
      ambientRef.current.intensity = THREE.MathUtils.lerp(ambientRef.current.intensity, targetIntensity, 0.05);
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.2} />
      {/* Key Light: Soft, cool white from top left */}
      <directionalLight position={[-5, 5, 5]} intensity={2} color="#ffffff" castShadow />

      {/* Rim Light: Sharp Electric Cyan from back right */}
      <spotLight position={[5, 2, -5]} intensity={4} color="#06b6d4" angle={0.5} penumbra={0.2} />

      {/* Fill Light: Deep Hyper Violet from bottom */}
      <directionalLight position={[0, -5, 2]} intensity={1.5} color="#7c3aed" />

      {/* High contrast studio lighting environment for premium reflections */}
      <Environment preset="studio" />
    </>
  );
}

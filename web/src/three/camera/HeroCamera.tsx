"use client";

import { PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { useTransitionStore } from "@/store/useTransitionStore";

export function HeroCamera() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const { mouse } = useThree();

  useFrame((state) => {
    if (cameraRef.current) {
      // Read cinematic transition progress from Zustand (0 to 1)
      const progress = useTransitionStore.getState().progress;

      // Extremely subtle, heavy, damped mouse parallax
      const targetX = (mouse.x * 0.5);
      const targetY = (mouse.y * 0.5) + (Math.sin(state.clock.elapsedTime * 0.3) * 0.1);
      
      // Camera eases toward the sculpture as the hero is covered
      const targetZ = THREE.MathUtils.lerp(10, 6, progress);

      cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, targetX, 0.02);
      cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, targetY, 0.02);
      cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, targetZ, 0.05);
      
      // Focus slightly right where the object will be
      cameraRef.current.lookAt(2, 0, 0); 
    }
  });

  // Architectural 30mm FOV completely flattens perspective distortion
  return <PerspectiveCamera ref={cameraRef} makeDefault position={[0, 0, 10]} fov={30} />;
}

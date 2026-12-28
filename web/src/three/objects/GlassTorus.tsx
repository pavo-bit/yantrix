"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useEnvironment } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import { GlassMaterial } from "../materials/GlassMaterial";
import * as THREE from "three";

extend({ GlassMaterial });

// Add type declaration for JSX so TS doesn't complain about <glassMaterial />
declare module "@react-three/fiber" {
  interface ThreeElements {
    glassMaterial: any;
  }
}

export function GlassTorus() {
  const materialRef = useRef<any>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  // Provide a generic environment map for the refraction (HDRI)
  const envMap = useEnvironment({ preset: "city" });

  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uTime += delta;
      // Pass the environment map to the custom shader for refraction sampling
      if (envMap) {
        materialRef.current.uEnvMap = envMap;
      }
    }
    if (meshRef.current) {
      // Immense physical inertia (extremely slow rotation)
      meshRef.current.rotation.x += delta * 0.02;
      meshRef.current.rotation.y += delta * 0.03;
    }
  });

  return (
    // Scaled up by 30% (from 0.54 to 0.70)
    <mesh ref={meshRef} position={[1.5, 0, 0]} scale={0.70}>
      {/* High-resolution geometry for maximum optical faceting */}
      <torusKnotGeometry args={[1.8, 0.45, 300, 24]} />
      <glassMaterial ref={materialRef} />
    </mesh>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { useFrame, extend, type ThreeElement } from "@react-three/fiber";
import * as THREE from "three";
import { GlassMaterial } from "../materials/GlassMaterial";
import { useLocalEnvMap, usePrefersReducedMotion } from "../utils/webgl";

extend({ GlassMaterial });

type GlassShaderMaterialInstance = THREE.ShaderMaterial & {
  uTime: number;
  uEnvMap: THREE.Texture | null;
};

declare module "@react-three/fiber" {
  interface ThreeElements {
    glassMaterial: ThreeElement<typeof GlassMaterial>;
  }
}

export function GlassTorus() {
  const materialRef = useRef<GlassShaderMaterialInstance>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const envMap = useLocalEnvMap();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const mesh = meshRef.current;
    const mat = materialRef.current;
    return () => {
      mesh?.geometry?.dispose();
      mat?.dispose();
    };
  }, []);

  useFrame((_state, delta) => {
    if (materialRef.current) {
      if (!reducedMotion) {
        materialRef.current.uTime += delta;
      }
      if (envMap && materialRef.current.uEnvMap !== envMap) {
        materialRef.current.uEnvMap = envMap;
      }
    }

    if (meshRef.current && !reducedMotion) {
      meshRef.current.rotation.x += delta * 0.025;
      meshRef.current.rotation.y += delta * 0.035;
    }
  });

  return (
    <mesh ref={meshRef} position={[1.4, 0, 0]} scale={0.68}>
      <torusKnotGeometry args={[1.8, 0.45, 240, 24]} />
      <glassMaterial ref={materialRef} />
    </mesh>
  );
}

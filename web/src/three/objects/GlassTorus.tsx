"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export function GlassTorus() {
  const meshRef = useRef<THREE.Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });
  // Damped spring state: [value, velocity]
  const tiltX = useRef([0, 0]);
  const tiltY = useRef([0, 0]);
  const size = useRef([0, 0]);
  const spin = useRef(0);
  const narrow = useThree((s) => s.size.width < 768);

  // The text overlay covers the canvas, so listen on the window.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dt = Math.min(delta, 1 / 30);
    const spring = (s: number[], target: number, k: number, c: number) => {
      s[1] += (k * (target - s[0]) - c * s[1]) * dt;
      s[0] += s[1] * dt;
      return s[0];
    };
    spin.current += dt;
    mesh.rotation.x = spin.current * 0.06 + spring(tiltX.current, pointer.current.y * 0.35, 30, 8);
    mesh.rotation.y = spin.current * 0.1 + spring(tiltY.current, pointer.current.x * 0.5, 30, 8);
    mesh.scale.setScalar(spring(size.current, narrow ? 0.32 : 0.7, 40, 9));
  });

  return (
    <mesh ref={meshRef} position={[narrow ? 2 : 1.5, narrow ? 0.7 : 0, 0]} scale={0}>
      <torusKnotGeometry args={[1.8, 0.45, 300, 48]} />
      {/* PBR: polished silver with a clear lacquer layer */}
      <meshPhysicalMaterial color="#d9dee8" metalness={1} roughness={0.18} clearcoat={1} clearcoatRoughness={0.06} />
    </mesh>
  );
}

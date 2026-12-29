"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** Procedural softbox studio: gives metal surfaces real reflections with no HDR download. */
export function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#0a0e18"]} />
      <Lightformer form="rect" intensity={4} color="#ffffff" position={[0, 5, 2]} scale={[10, 3, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2.5} color="#cfdcf5" position={[-6, 1, 1]} scale={[2, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={3} color="#ffffff" position={[6, -1, 2]} scale={[1, 7, 1]} target={[0, 0, 0]} />
      <Lightformer form="ring" intensity={1.5} color="#8ea2c8" position={[2, 2, -6]} scale={4} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.8} color="#56637f" position={[0, -5, 0]} scale={[10, 4, 1]} target={[0, 0, 0]} />
    </Environment>
  );
}

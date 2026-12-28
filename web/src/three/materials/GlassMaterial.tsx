import { shaderMaterial } from "@react-three/drei";
import * as THREE from "three";
import { glassVertexShader, glassFragmentShader } from "./glassShaders";

export const GlassMaterial = shaderMaterial(
  {
    uTime: 0,
    uColor1: new THREE.Color("#7c3aed"), // Hyper Violet
    uColor2: new THREE.Color("#06b6d4"), // Electric Cyan
    uEnvMap: null,
  },
  glassVertexShader,
  glassFragmentShader,
  (material) => {
    if (material) {
      material.transparent = true;
      material.side = THREE.DoubleSide;
    }
  }
);

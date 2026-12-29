"use client";

import { StudioEnvironment } from "./StudioEnvironment";

export function HeroLights() {
  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[-5, 5, 5]} intensity={1.6} color="#ffffff" />
      <spotLight position={[5, 2, -5]} intensity={40} color="#aebfe0" angle={0.5} penumbra={0.6} />
      <StudioEnvironment />
    </>
  );
}

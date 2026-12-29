"use client";

import dynamic from "next/dynamic";
import { HeroOverlay } from "./HeroOverlay";

// Dynamically import the heavy WebGL component, rendering a placeholder during SSR
const HeroScene = dynamic(() => import("../../../three/experience/HeroScene").then(mod => mod.HeroScene), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-transparent" />
});

export function Hero() {
  return (
    <section id="hero" className="hero-section relative w-full h-screen overflow-hidden bg-transparent">
      {/* 3D WebGL Background */}
      <HeroScene />
      
      {/* 2D Typography and Metadata Overlay */}
      <HeroOverlay />
    </section>
  );
}

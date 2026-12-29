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
    <section id="hero" className="hero-section relative w-full h-screen supports-[height:100svh]:h-[100svh] overflow-hidden bg-transparent">
      {/* The frame recedes into a rounded panel as the next section rises over it */}
      <div className="hero-frame absolute inset-0 overflow-hidden origin-[50%_35%] will-change-transform">
        {/* 3D WebGL Background */}
        <div className="hero-canvas absolute inset-0">
          <HeroScene />
        </div>

        {/* 2D Typography and Metadata Overlay */}
        <HeroOverlay />

        <div aria-hidden className="hero-shade absolute inset-0 z-20 bg-[#02030a] opacity-0 pointer-events-none" />
      </div>
    </section>
  );
}

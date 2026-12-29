import { Hero } from "@/features/hero/components/Hero";
import dynamic from "next/dynamic";

const SelectedWorks = dynamic(
  () => import("@/features/selectedWorks/components/SelectedWorks").then(mod => mod.SelectedWorks),
  { ssr: true }
);

const Capabilities = dynamic(
  () => import("@/features/capabilities/components/Capabilities").then(mod => mod.Capabilities),
  { ssr: true }
);

const DiscoveryPortal = dynamic(
  () => import("@/features/discovery/components/DiscoveryPortal").then(mod => mod.DiscoveryPortal),
  { ssr: true }
);

import { TransitionManager } from "@/components/layout/TransitionManager";

export default function Home() {
  return (
    <main className="min-h-screen">
      <TransitionManager>
        <Hero />
        {/* One sheet that slides over the pinned hero */}
        <div className="relative z-10">
          <SelectedWorks />
          <Capabilities />
          <DiscoveryPortal />
        </div>
      </TransitionManager>
    </main>
  );
}

import { Reveal } from "@/components/motion/Reveal";
import { ScopeBuilderClient } from "./ScopeBuilderClient";

export function DiscoveryPortal() {
  return (
    <section id="discovery" className="relative w-full min-h-screen bg-[var(--color-deep-void)] overflow-hidden flex flex-col md:flex-row border-t border-white/10">
      
      {/* Left Column: Branding / Info */}
      <div className="w-full md:w-1/3 flex flex-col justify-between gap-12 p-8 md:p-12 md:pt-28 bg-black/40 border-r border-white/5 relative z-10">
        <Reveal>
          <h2 className="font-editorial text-5xl font-light text-[var(--color-electric-platinum)]">
            DISCOVERY <br />
            <span className="italic">PORTAL</span>
          </h2>
          <p className="font-mono text-sm uppercase tracking-widest mt-4 text-[var(--color-muted-silver)]">
            Client Scope Builder
          </p>
        </Reveal>

        <div className="font-mono text-xs text-[var(--color-muted-silver)]/50">
          SECURE CONNECTION <br/>
          ENCRYPTED TRANSMISSION
        </div>
      </div>

      {/* Right Column: Multi-step Form */}
      <div className="w-full md:w-2/3 relative p-12 flex items-center justify-center">
        {/* Ambient background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[var(--color-electric-cyan)] rounded-full blur-[150px] opacity-10 pointer-events-none" />
        
        <Reveal delay={0.12} className="w-full">
          <ScopeBuilderClient />
        </Reveal>
      </div>

    </section>
  );
}

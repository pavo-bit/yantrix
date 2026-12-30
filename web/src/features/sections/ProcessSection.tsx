"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { useMotion } from "@/features/card/MotionContext";

const STOPS = [
  {
    step: "01",
    title: "Discuss",
    summary: "We map your current workflow, bottlenecks, and goals on a focused call.",
    deliverable: "You receive: a written scope note, module list, and realistic timeline.",
  },
  {
    step: "02",
    title: "Design",
    summary: "We lay out screens, user flows, and data structure before writing production code.",
    deliverable: "You receive: clickable screen layouts and confirmed price milestones.",
  },
  {
    step: "03",
    title: "Build",
    summary: "We build and test in weekly checkpoints using your real data formats and team feedback.",
    deliverable: "You receive: staging access, data import dry-runs, and staff training.",
  },
  {
    step: "04",
    title: "Support",
    summary: "After launch, we handle updates, backups, and new features as your business grows.",
    deliverable: "You receive: full source code ownership, documentation, and direct support.",
  },
];

export function ProcessSection() {
  const [active, setActive] = useState(0);
  const { selectServiceForEnquiry } = useMotion();
  const current = STOPS[active];

  return (
    <section id="process" className="py-20 md:py-24 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="max-w-2xl space-y-3" data-card-slot="process">
          <p className="text-[14px] font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
            Process
          </p>
          <h2 className="section-heading">
            From first call to long-term support.
          </h2>
        </div>

        {/* Interactive rail stops */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3" role="tablist" aria-label="Project stages">
          {STOPS.map((stop, idx) => {
            const isSelected = active === idx;
            return (
              <button
                key={stop.step}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActive(idx)}
                className={`min-h-[48px] px-4 py-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "border-[#D6DEEC] bg-[#D6DEEC] text-[#05070D]"
                    : "border-[#D6DEEC]/20 bg-[#0B0F1A] text-[#F1F4F8] hover:border-[#D6DEEC]/50"
                }`}
              >
                <span className={`block text-[14px] ${isSelected ? "text-[#05070D]/70" : "text-[#A3ACBB]"}`}>
                  {stop.step}
                </span>
                <span className="font-display text-2xl font-medium">{stop.title}</span>
              </button>
            );
          })}
        </div>

        {/* Gliding face card */}
        <FloatingCard enableShader>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-3">
              <p className="text-[14px] text-[#A3ACBB]">
                Stage {current.step} · {current.title}
              </p>
              <h3 className="font-display text-3xl md:text-4xl font-medium text-[#F1F4F8]">
                {current.summary}
              </h3>
              <p className="text-[16px] text-[#D6DEEC]">{current.deliverable}</p>
            </div>
            <div className="md:col-span-4 flex md:justify-end">
              <button
                type="button"
                onClick={() => selectServiceForEnquiry("Not sure")}
                className="btn-primary cursor-pointer"
              >
                <span>Start stage 01</span>
                <ArrowRight className="w-4 h-4" aria-hidden />
              </button>
            </div>
          </div>
        </FloatingCard>
      </div>
    </section>
  );
}

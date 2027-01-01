"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { SectionReveal } from "@/features/card/SectionReveal";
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
    <section id="process" className="py-16 lg:py-28 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl space-y-12">
        <SectionReveal>
          <div className="max-w-2xl space-y-3">
            <p className="label-text font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
              Process
            </p>
            <h2 className="section-heading">
              From first call to long-term support.
            </h2>
          </div>
        </SectionReveal>

        {/* Interactive rail stops (250ms tab transition) */}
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
                className={`min-h-[48px] px-4 py-3 rounded-2xl border text-left transition-colors duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)] cursor-pointer ${
                  isSelected
                    ? "border-[#D6DEEC] bg-[#D6DEEC] text-[#05070D]"
                    : "border-[#D6DEEC]/20 bg-[#0B0F1A] text-[#F1F4F8] hover:border-[#D6DEEC]/50"
                }`}
              >
                <span className={`block label-text ${isSelected ? "text-[#05070D]/70" : "text-[#A3ACBB]"}`}>
                  {stop.step}
                </span>
                <span className="card-heading">{stop.title}</span>
              </button>
            );
          })}
        </div>

        {/* Quiet card entrance */}
        <SectionReveal>
          <FloatingCard>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8 space-y-3">
                <p className="label-text text-[#A3ACBB]">
                  Stage {current.step} · {current.title}
                </p>
                <h3 className="card-heading">{current.summary}</h3>
                <p className="body-text text-[#D6DEEC]">{current.deliverable}</p>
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
        </SectionReveal>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";

export function PortfolioFirstPageTemplate({
  compact = true,
}: {
  compact?: boolean;
}) {
  return (
    <div className="relative w-full h-full bg-[#F7F5F0] text-[#111815] flex flex-col justify-between p-4 md:p-6 select-none overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-[#0F3D2E]/15 pb-2.5">
        <div className="flex items-center gap-2 font-sans text-[10px] tracking-[0.12em] uppercase text-[#0F3D2E] font-medium">
          <span className="px-1.5 py-0.5 border border-[#0F3D2E]/30 rounded-[2px]">AJ</span>
          <span>Anupam Jena</span>
        </div>
        <div className="hidden sm:flex items-center gap-2.5 font-sans text-[8px] tracking-[0.1em] uppercase text-[#111815]/55">
          <span>01 About</span>
          <span>02 Research</span>
          <span>03 Publications</span>
          {!compact && (
            <>
              <span>04 Journey</span>
              <span>05 Service</span>
              <span>06 Contact</span>
            </>
          )}
        </div>
      </div>

      {/* First Page Hero Body */}
      <div className="flex-1 grid grid-cols-12 gap-3 md:gap-5 items-center py-3 min-h-0">
        <div className="col-span-7 flex flex-col justify-center gap-1.5 md:gap-2">
          <div className="font-sans text-[8px] md:text-[9px] uppercase tracking-[0.14em] text-[#0F3D2E]">
            Neuchâtel, Switzerland · LAMD, EPFL
          </div>
          <h4 className="font-display text-2xl md:text-4xl leading-[0.95] font-normal text-[#111815]">
            Anupam Jena
          </h4>
          <p className="font-sans text-[9px] md:text-[10px] text-[#111815]/70 leading-snug">
            Thermal-Fluid Engineer · PhD Candidate in Energy, EPFL
          </p>
          <p className="font-display text-sm md:text-lg text-[#0F3D2E] leading-tight mt-0.5">
            Cooling the blades that run <span className="italic">hotter.</span>
          </p>
          {!compact && (
            <p className="font-sans text-[10px] text-[#111815]/70 leading-relaxed mt-1">
              Doctoral researcher at EPFL&apos;s Laboratory for Applied Mechanical Design developing advanced internal cooling strategies for gas turbine blades through liquid crystal thermography, high-fidelity CFD, and data-driven models.
            </p>
          )}
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            <span className="font-sans text-[8px] px-2 py-0.5 border border-[#0F3D2E]/30 text-[#0F3D2E] rounded-[2px]">
              anupam.jena@epfl.ch →
            </span>
            <span className="font-sans text-[8px] px-2 py-0.5 border border-[#111815]/15 text-[#111815]/70 rounded-[2px]">
              EPFL Profile ↗
            </span>
          </div>
        </div>

        {/* Portrait Frame */}
        <div className="col-span-5 h-full max-h-[210px] md:max-h-[260px] relative rounded-sm overflow-hidden border border-[#0F3D2E]/20 bg-[#E6E2D8]">
          <Image
            src="https://anupamjena.netlify.app/assets/portrait.jpg"
            alt="Portrait of Anupam Jena"
            fill
            sizes="(min-width: 768px) 220px, 140px"
            className="object-cover object-top"
          />
        </div>
      </div>

      {/* Bottom Template Tag */}
      <div className="flex items-center justify-between border-t border-[#0F3D2E]/15 pt-2 font-sans text-[8px] uppercase tracking-[0.14em] text-[#111815]/50">
        <span>Portfolio Template · Page 01</span>
        <span className="text-[#0F3D2E]">anupamjena.netlify.app</span>
      </div>
    </div>
  );
}

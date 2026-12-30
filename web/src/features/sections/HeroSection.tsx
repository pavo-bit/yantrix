"use client";

import { ArrowRight, Layers, Globe, Code2 } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { useMotion } from "@/features/card/MotionContext";

export function HeroSection() {
  const { selectServiceForEnquiry } = useMotion();

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] flex items-center pt-28 pb-16 px-4 md:px-8"
    >
      <div className="mx-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Clear value proposition & two buttons */}
        <div className="lg:col-span-7 space-y-6">
          <p className="text-[14px] font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
            Yantrix · Odisha, India
          </p>

          <h1 className="display-heading">
            Software that runs your business.
          </h1>

          <p className="text-[18px] md:text-[20px] text-[#A3ACBB] max-w-xl leading-relaxed">
            ERP, websites and custom software, built in Odisha.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => selectServiceForEnquiry("Not sure")}
              className="btn-primary cursor-pointer"
            >
              <span>Book a free consultation</span>
              <ArrowRight className="w-4 h-4" aria-hidden />
            </button>

            <a href="#work" className="btn-secondary">
              See our work
            </a>
          </div>
        </div>

        {/* Right: Floating Master Card */}
        <div className="lg:col-span-5" data-card-slot="hero">
          <FloatingCard enableShader levitateIndex={0}>
            <div className="space-y-5">
              <div className="flex items-center justify-between text-[14px] text-[#A3ACBB]">
                <span>00 · Core Practice</span>
                <span>Odisha</span>
              </div>

              <h2 className="font-display text-3xl md:text-4xl font-medium text-[#F1F4F8]">
                Three systems under one roof
              </h2>

              <p className="text-[16px] text-[#A3ACBB]">
                Practical business software designed around clear workflows, fast loading, and long-term ownership.
              </p>

              <ul className="space-y-3 pt-1">
                <li className="flex items-center gap-3 text-[15px] text-[#F1F4F8]">
                  <Layers className="w-4 h-4 text-[#D6DEEC] shrink-0" aria-hidden />
                  <span>ERP — billing, stock, staff and reports</span>
                </li>
                <li className="flex items-center gap-3 text-[15px] text-[#F1F4F8]">
                  <Globe className="w-4 h-4 text-[#D6DEEC] shrink-0" aria-hidden />
                  <span>Websites — fast, search-ready presence</span>
                </li>
                <li className="flex items-center gap-3 text-[15px] text-[#F1F4F8]">
                  <Code2 className="w-4 h-4 text-[#D6DEEC] shrink-0" aria-hidden />
                  <span>Custom Software — built for your team</span>
                </li>
              </ul>

              <div className="pt-2 border-t border-[#D6DEEC]/15">
                <a
                  href="#services"
                  className="inline-flex items-center gap-2 text-[15px] font-medium text-[#D6DEEC] hover:text-[#F1F4F8]"
                >
                  <span>Explore services</span>
                  <ArrowRight className="w-4 h-4" aria-hidden />
                </a>
              </div>
            </div>
          </FloatingCard>
        </div>
      </div>
    </section>
  );
}

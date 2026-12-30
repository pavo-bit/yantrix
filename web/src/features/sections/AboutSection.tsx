"use client";

import { ArrowRight, MapPin } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { STUDIO_ADDRESS } from "@/lib/siteConfig";

export function AboutSection() {
  return (
    <section id="about" className="py-20 md:py-24 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-[14px] font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
            About Yantrix
          </p>
          <h2 className="section-heading">
            Built in Odisha, engineered for everyday reliability.
          </h2>
          <p className="text-[16px] text-[#A3ACBB] leading-relaxed">
            Yantrix partners with business owners and teams who want dependable software without agency bloat. You speak directly with the engineers designing, building, and maintaining your system.
          </p>
          <div className="flex items-center gap-2 text-[15px] text-[#D6DEEC]">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden />
            <span>{STUDIO_ADDRESS}</span>
          </div>
          <div className="pt-2">
            <a
              href="#faq"
              className="inline-flex items-center gap-2 min-h-[44px] text-[15px] font-medium text-[#D6DEEC] hover:text-[#F1F4F8]"
            >
              <span>Read common questions</span>
              <ArrowRight className="w-4 h-4" aria-hidden />
            </a>
          </div>
        </div>

        <div className="lg:col-span-6" data-card-slot="about">
          <FloatingCard levitateIndex={1}>
            <div className="space-y-4">
              <p className="text-[14px] text-[#A3ACBB]">How we work</p>
              <h3 className="font-display text-3xl font-medium text-[#F1F4F8]">
                Clear scope, direct access, full ownership
              </h3>
              <ul className="space-y-3 text-[16px] text-[#A3ACBB]">
                <li>1. Plain-language proposals before work starts.</li>
                <li>2. Weekly working previews tested on real phones and networks.</li>
                <li>3. You own your domain, database, and source code from day one.</li>
              </ul>
            </div>
          </FloatingCard>
        </div>
      </div>
    </section>
  );
}

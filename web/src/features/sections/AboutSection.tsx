"use client";

import { ArrowRight, MapPin } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { SectionReveal } from "@/features/card/SectionReveal";
import { STUDIO_ADDRESS } from "@/lib/siteConfig";

export function AboutSection() {
  return (
    <section id="about" className="py-16 lg:py-28 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <SectionReveal className="lg:col-span-6 space-y-5">
          <p className="label-text font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
            About Yantrix
          </p>
          <h2 className="section-heading">
            Built in Odisha, engineered for everyday reliability.
          </h2>
          <p className="body-text text-[#A3ACBB]">
            Yantrix partners with business owners and teams who want dependable software without agency bloat. You speak directly with the engineers designing, building, and maintaining your system.
          </p>
          <div className="flex items-center gap-2 body-text text-[#D6DEEC]">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden />
            <span>{STUDIO_ADDRESS}</span>
          </div>
          <div className="pt-2">
            <a
              href="#faq"
              className="inline-flex items-center gap-2 min-h-[44px] body-text font-medium text-[#D6DEEC] hover:text-[#F1F4F8]"
            >
              <span>Read common questions</span>
              <ArrowRight className="w-4 h-4" aria-hidden />
            </a>
          </div>
        </SectionReveal>

        <SectionReveal className="lg:col-span-6" delayMs={60}>
          <FloatingCard>
            <div className="space-y-4">
              <p className="label-text text-[#A3ACBB]">How we work</p>
              <h3 className="card-heading">
                Clear scope, direct access, full ownership
              </h3>
              <ul className="space-y-3 body-text text-[#A3ACBB]">
                <li>1. Plain-language proposals before work starts.</li>
                <li>2. Weekly working previews tested on real phones and networks.</li>
                <li>3. You own your domain, database, and source code from day one.</li>
              </ul>
            </div>
          </FloatingCard>
        </SectionReveal>
      </div>
    </section>
  );
}

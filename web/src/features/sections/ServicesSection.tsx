"use client";

import { ArrowRight, Layers, Globe, Code2 } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { SectionReveal } from "@/features/card/SectionReveal";
import { useMotion, type ServiceChoice } from "@/features/card/MotionContext";

const SERVICES: {
  num: string;
  title: string;
  choice: ServiceChoice;
  summary: string;
  chips: string[];
  icon: typeof Layers;
  nextHref: string;
  nextLabel: string;
}[] = [
  {
    num: "01",
    title: "ERP",
    choice: "ERP",
    summary: "Run billing, stock, staff and reports from one system.",
    chips: ["GST Billing", "Inventory", "Staff & Attendance", "Daily Reports"],
    icon: Layers,
    nextHref: "#erp",
    nextLabel: "See ERP modules",
  },
  {
    num: "02",
    title: "Websites",
    choice: "Website",
    summary: "Fast, search-ready websites that turn visitors into enquiries.",
    chips: ["Mobile First", "SEO & Schema", "CMS Editing", "Direct Leads"],
    icon: Globe,
    nextHref: "#work",
    nextLabel: "See our work",
  },
  {
    num: "03",
    title: "Custom Software",
    choice: "Custom Software",
    summary: "Software shaped around how your team already works.",
    chips: ["Client Portals", "Internal Tools", "API Integrations", "Data Migration"],
    icon: Code2,
    nextHref: "#process",
    nextLabel: "See how we work",
  },
];

export function ServicesSection() {
  const { selectServiceForEnquiry } = useMotion();

  return (
    <section id="services" className="py-16 lg:py-28 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl space-y-12">
        <SectionReveal className="max-w-2xl space-y-4">
          <div data-card-slot="services">
            <p className="label-text font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
              Services
            </p>
            <h2 className="section-heading mt-2">Three ways we help.</h2>
          </div>
        </SectionReveal>

        {/* Sticky stack on phones (<768px), 3-card grid on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SERVICES.map((srv, idx) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.num}
                className="sticky top-24 md:static"
                style={{ zIndex: idx + 1 }}
              >
                <SectionReveal delayMs={idx * 60}>
                  <FloatingCard levitateIndex={(idx % 3) as 0 | 1 | 2} enableShader>
                  <div className="flex flex-col justify-between gap-6 min-h-[300px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-[14px] text-[#A3ACBB]">
                        <span>{srv.num}</span>
                        <Icon className="w-5 h-5 text-[#D6DEEC]" aria-hidden />
                      </div>

                      <h3 className="font-display text-3xl font-medium text-[#F1F4F8]">
                        {srv.title}
                      </h3>

                      <p className="text-[16px] text-[#A3ACBB]">{srv.summary}</p>

                      <ul className="flex flex-wrap gap-2 pt-1">
                        {srv.chips.map((chip) => (
                          <li
                            key={chip}
                            className="rounded-full border border-[#D6DEEC]/20 px-3 py-1 text-[14px] text-[#D6DEEC]"
                          >
                            {chip}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-[#D6DEEC]/15 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => selectServiceForEnquiry(srv.choice)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] label-text font-medium text-[#D6DEEC] hover:text-[#F1F4F8] cursor-pointer whitespace-nowrap"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden />
                      </button>

                      <a
                        href={srv.nextHref}
                        className="label-text text-[#A3ACBB] hover:text-[#F1F4F8] py-2 whitespace-nowrap"
                      >
                        {srv.nextLabel}
                      </a>
                    </div>
                  </div>
                  </FloatingCard>
                </SectionReveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

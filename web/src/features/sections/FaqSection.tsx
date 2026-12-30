"use client";

import { useState } from "react";
import { ChevronDown, ArrowRight } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";

const FAQS = [
  {
    q: "What does a project cost?",
    a: "Cost depends on scope and complexity. Simple business websites typically start under ₹50,000, while custom ERP modules and multi-workflow software are quoted clearly after a free consultation.",
  },
  {
    q: "How long does it take to launch?",
    a: "A focused website usually launches in 2 to 4 weeks. Custom ERP modules and internal business software are delivered in phases so your team can start using core features early.",
  },
  {
    q: "Who owns the code and data?",
    a: "You do. Once delivered, your repository, database, and hosting accounts belong completely to your business with no lock-in.",
  },
  {
    q: "What support follows after launch?",
    a: "We provide bug fixes, security updates, backups, and optional ongoing feature retainers so your system stays reliable as your team grows.",
  },
  {
    q: "Can you move our existing spreadsheet or tally data?",
    a: "Yes. We import and clean existing customer, product, and invoice records from Excel, CSV, or legacy tools before going live.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 md:py-24 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-4 space-y-5" data-card-slot="faq">
          <p className="text-[14px] font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
            FAQ
          </p>
          <h2 className="section-heading">Common questions.</h2>
          <FloatingCard>
            <div className="space-y-3">
              <p className="text-[16px] text-[#A3ACBB]">
                Have a specific question about your workflow or budget?
              </p>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 min-h-[44px] text-[15px] font-medium text-[#D6DEEC] hover:text-[#F1F4F8]"
              >
                <span>Ask us directly</span>
                <ArrowRight className="w-4 h-4" aria-hidden />
              </a>
            </div>
          </FloatingCard>
        </div>

        <div className="lg:col-span-8 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="yantrix-card-surface overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full min-h-[56px] px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-display text-2xl font-medium text-[#F1F4F8]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#D6DEEC] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-[16px] text-[#A3ACBB] leading-relaxed border-t border-[#D6DEEC]/10 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

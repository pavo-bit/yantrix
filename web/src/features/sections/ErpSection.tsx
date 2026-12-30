"use client";

import { ArrowRight } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { useMotion } from "@/features/card/MotionContext";

const ERP_LAYERS = [
  {
    step: "Layer 01",
    title: "Billing & Invoices",
    detail: "Generate GST-ready bills, track pending payments, and keep customer ledgers in one place.",
  },
  {
    step: "Layer 02",
    title: "Stock & Inventory",
    detail: "Monitor incoming purchases, warehouse stock levels, and low-stock alerts in real time.",
  },
  {
    step: "Layer 03",
    title: "Staff & Operations",
    detail: "Manage role permissions, attendance logs, and branch-level approvals without paper trails.",
  },
  {
    step: "Layer 04",
    title: "Reports & Exports",
    detail: "View daily sales, margins, and tax summaries at a glance, ready to export for your CA.",
  },
];

export function ErpSection() {
  const { selectServiceForEnquiry } = useMotion();

  return (
    <section id="erp" className="py-20 md:py-24 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6" data-card-slot="erp">
          <div className="max-w-2xl space-y-3">
            <p className="text-[14px] font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
              ERP Systems
            </p>
            <h2 className="section-heading">
              One system instead of five spreadsheets.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => selectServiceForEnquiry("ERP")}
            className="btn-primary self-start md:self-auto cursor-pointer"
          >
            <span>Request an ERP walkthrough</span>
            <ArrowRight className="w-4 h-4" aria-hidden />
          </button>
        </div>

        {/* Four layered modules, 24px depth offset on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
          {ERP_LAYERS.map((layer, idx) => (
            <div
              key={layer.step}
              className="lg:transition-transform"
              style={{ marginTop: `${idx * 24}px` }}
            >
              <FloatingCard levitateIndex={(idx % 3) as 0 | 1 | 2}>
                <div className="space-y-3">
                  <p className="text-[14px] text-[#A3ACBB]">{layer.step}</p>
                  <h3 className="font-display text-2xl font-medium text-[#F1F4F8]">
                    {layer.title}
                  </h3>
                  <p className="text-[16px] text-[#A3ACBB]">{layer.detail}</p>
                </div>
              </FloatingCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

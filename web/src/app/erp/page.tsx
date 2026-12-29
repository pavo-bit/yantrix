import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "ERP Systems",
  description:
    "Custom ERP systems built around your inventory, procurement, GST billing, approvals and multi-branch operations.",
};

const problemsSolved = [
  "Stock numbers that do not match between warehouse and billing",
  "Manual purchase orders and vendor follow-ups scattered across WhatsApp and spreadsheets",
  "Approval bottlenecks for discounts, credit limits and expenses",
  "Month-end reconciliation delays across branches or warehouses",
];

const modules = [
  {
    title: "Inventory & Warehouse",
    description:
      "Multi-location stock tracking, batch/serial numbers, reorder alerts and stock transfers.",
  },
  {
    title: "Procurement & Vendors",
    description:
      "Purchase requisitions, vendor quotes, purchase orders, GRN matching and payment tracking.",
  },
  {
    title: "Sales & GST Billing",
    description:
      "Quotations, sales orders, GST-compliant invoicing, credit notes and customer ledgers.",
  },
  {
    title: "Approvals & Permissions",
    description:
      "Role-based access, multi-level approval rules and full audit trails on every edit.",
  },
];

const faqs = [
  {
    q: "Do we have to switch everything on day one?",
    a: "No. We roll out in phases—usually starting with your highest-friction module such as inventory or billing—so your team adapts without disruption.",
  },
  {
    q: "Can you migrate data from Tally or spreadsheets?",
    a: "Yes. We clean and import your existing item masters, customer lists, vendor records and opening balances as part of rollout.",
  },
  {
    q: "What happens after launch?",
    a: "We train your staff, provide documentation, and offer ongoing support for bug fixes, new reports and workflow adjustments.",
  },
];

export default function ErpPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-28 space-y-24">
      <section className="max-w-3xl space-y-6">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#C5CBD3]">
          01 · ERP Systems
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-5xl sm:text-6xl font-normal text-[#EEF0F4] leading-[1.08]">
          One system for stock, billing, procurement and approvals.
        </h1>
        <p className="text-base sm:text-lg text-[#A9AFB9] leading-relaxed">
          Off-the-shelf ERPs force your staff into rigid screens they end up
          bypassing. Yantrix builds ERP systems shaped around how your business
          actually buys, stores, bills and approves.
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <Button href="/contact?service=erp" variant="primary">
            Book an ERP consultation
          </Button>
          <Button href="/#process" variant="secondary">
            See how we roll out
          </Button>
        </div>
      </section>

      <section className="space-y-8 border-t border-[#C5CBD3]/15 pt-16">
        <SectionHeading
          eyebrow="Problems Solved"
          title="Built to replace spreadsheet workarounds."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {problemsSolved.map((item) => (
            <Card key={item} className="flex items-start gap-3 p-6">
              <Check className="w-5 h-5 text-[#C5CBD3] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-base text-[#EEF0F4]">{item}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-8 border-t border-[#C5CBD3]/15 pt-16">
        <SectionHeading
          eyebrow="Core Modules"
          title="Start with what you need, expand as you grow."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {modules.map((mod) => (
            <Card key={mod.title} className="space-y-3">
              <h3 className="font-[family-name:var(--font-heading)] text-2xl text-[#EEF0F4]">
                {mod.title}
              </h3>
              <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
                {mod.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-8 border-t border-[#C5CBD3]/15 pt-16">
        <SectionHeading eyebrow="FAQ" title="Common questions." />
        <div className="space-y-4">
          {faqs.map((item) => (
            <Card key={item.q} className="space-y-2 p-6">
              <h3 className="text-base font-medium text-[#EEF0F4]">{item.q}</h3>
              <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
                {item.a}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

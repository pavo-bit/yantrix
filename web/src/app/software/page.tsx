import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Custom Software",
  description:
    "Tailored web applications, client portals, internal operations tools and system integrations built around your rules.",
};

const projectKinds = [
  {
    title: "Client & Vendor Portals",
    description:
      "Give dealers, customers or suppliers a single place to place orders, check status, download invoices and raise tickets.",
  },
  {
    title: "Internal Operations Tools",
    description:
      "Custom dashboards, dispatch trackers, quality-check logs and approval tools built for your exact team workflow.",
  },
  {
    title: "API & System Integrations",
    description:
      "Connect your accounting, payment gateway, CRM, logistics or ERP systems so data moves automatically without manual re-entry.",
  },
];

const scopingSteps = [
  {
    step: "01",
    title: "Workflow Mapping",
    detail: "We shadow or walk through your current process and document edge cases.",
  },
  {
    step: "02",
    title: "Fixed-Scope Specification",
    detail: "You receive a clear breakdown of screens, user roles, integrations, timeline and cost.",
  },
  {
    step: "03",
    title: "Milestone Sprints",
    detail: "Weekly staging builds you can click through and test before the next milestone begins.",
  },
];

export default function SoftwarePage() {
  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-28 space-y-24">
      <section className="max-w-3xl space-y-6">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#C5CBD3]">
          03 · Custom Software
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-5xl sm:text-6xl font-normal text-[#EEF0F4] leading-[1.08]">
          Applications shaped around your exact rules.
        </h1>
        <p className="text-base sm:text-lg text-[#A9AFB9] leading-relaxed">
          When off-the-shelf SaaS forces your team into manual exports and
          workarounds, custom software pays for itself in saved hours and fewer
          errors.
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <Button href="/contact?service=software" variant="primary">
            Discuss custom software
          </Button>
          <Button href="/#process" variant="secondary">
            See our process
          </Button>
        </div>
      </section>

      <section className="space-y-8 border-t border-[#C5CBD3]/15 pt-16">
        <SectionHeading
          eyebrow="What We Build"
          title="Focused software for real operational bottlenecks."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {projectKinds.map((item) => (
            <Card key={item.title} className="space-y-3">
              <h3 className="font-[family-name:var(--font-heading)] text-2xl text-[#EEF0F4]">
                {item.title}
              </h3>
              <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
                {item.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-8 border-t border-[#C5CBD3]/15 pt-16">
        <SectionHeading
          eyebrow="How Scoping Works"
          title="Clarity before a single line of code is billed."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {scopingSteps.map((item) => (
            <Card key={item.step} className="space-y-3">
              <p className="text-xs font-medium tracking-[0.2em] text-[#C5CBD3]">
                {item.step}
              </p>
              <h3 className="font-[family-name:var(--font-heading)] text-2xl text-[#EEF0F4]">
                {item.title}
              </h3>
              <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
                {item.detail}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

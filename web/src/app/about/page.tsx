import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { trustPillars } from "@/content/process";
import { siteConfig } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Who Yantrix is, where we operate, and how we design, build and support ERP systems, websites and custom software.",
};

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-28 space-y-20">
      <section className="max-w-3xl space-y-6">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#C5CBD3]">
          About Yantrix
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-5xl sm:text-6xl font-normal text-[#EEF0F4] leading-[1.08]">
          Practical software engineering, built to last.
        </h1>
        <p className="text-base sm:text-lg text-[#A9AFB9] leading-relaxed">
          Yantrix is a software studio based in {siteConfig.location}. We work
          with growing businesses that need reliable ERP systems, credible
          websites and custom internal tools—without bloated timelines or agency
          handoffs.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#C5CBD3]/15 pt-16">
        {trustPillars.map((pillar) => (
          <Card key={pillar.title} className="space-y-3">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-normal text-[#EEF0F4]">
              {pillar.title}
            </h2>
            <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
              {pillar.description}
            </p>
          </Card>
        ))}
      </section>

      <section className="border-t border-[#C5CBD3]/15 pt-16 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div className="space-y-2">
          <h2 className="font-[family-name:var(--font-heading)] text-3xl text-[#EEF0F4]">
            Want to talk through a requirement?
          </h2>
          <p className="text-base text-[#A9AFB9]">
            We reply {siteConfig.replyTime.toLowerCase()}.
          </p>
        </div>
        <Button href="/contact" variant="primary">
          Book a consultation
        </Button>
      </section>
    </div>
  );
}

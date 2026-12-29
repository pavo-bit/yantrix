import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Business Websites",
  description:
    "Fast, credible business websites designed to explain what you do clearly and convert visitors into enquiries.",
};

const siteTypes = [
  {
    title: "Company & B2B Websites",
    description:
      "Clear positioning, structured service pages and direct enquiry flows for manufacturers, distributors and service firms.",
  },
  {
    title: "Product & Service Catalogues",
    description:
      "Fast, searchable catalogues where buyers can inspect specifications and request a quote without friction.",
  },
  {
    title: "Launch & Campaign Pages",
    description:
      "Focused landing pages built to load fast on mobile networks and route leads straight to your team or WhatsApp.",
  },
];

const included = [
  "Clear page structure and copy refinement so visitors understand your offer in seconds",
  "Responsive design tested across mobile (375px), tablet and desktop screens",
  "Accessible enquiry forms with spam protection, server validation and instant alerts",
  "Technical SEO foundations: metadata, sitemap, robots.txt and structured business data",
  "Fast static rendering with no heavy scripts slowing down mid-range phones",
];

export default function WebsitesPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-28 space-y-24">
      <section className="max-w-3xl space-y-6">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#C5CBD3]">
          02 · Business Websites
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-5xl sm:text-6xl font-normal text-[#EEF0F4] leading-[1.08]">
          Websites built for clarity, speed and real enquiries.
        </h1>
        <p className="text-base sm:text-lg text-[#A9AFB9] leading-relaxed">
          A business website should explain what you do in a few seconds, look
          credible on every screen and make it effortless for a serious buyer to
          reach you.
        </p>
        <div className="flex flex-wrap gap-4 pt-2">
          <Button href="/contact?service=websites" variant="primary">
            Start a website project
          </Button>
          <Button href="/#process" variant="secondary">
            See our process
          </Button>
        </div>
      </section>

      <section className="space-y-8 border-t border-[#C5CBD3]/15 pt-16">
        <SectionHeading
          eyebrow="Types of Site"
          title="Built for how B2B and service buyers evaluate you."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {siteTypes.map((item) => (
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
          eyebrow="What Is Included"
          title="Everything needed for a clean launch."
        />
        <Card className="space-y-4">
          <ul className="space-y-3">
            {included.map((item) => (
              <li key={item} className="flex items-start gap-3 text-base text-[#EEF0F4]">
                <Check className="w-5 h-5 text-[#C5CBD3] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, Check, Code2, Globe, Layers, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { services, type ServiceSlug } from "@/content/services";
import { processSteps, trustPillars } from "@/content/process";
import { siteConfig } from "@/content/site";

const serviceIcons: Record<ServiceSlug, typeof Layers> = {
  erp: Layers,
  websites: Globe,
  software: Code2,
};

export default function HomePage() {
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
    "Hi Yantrix, I would like to discuss a project."
  )}`;

  return (
    <div>
      {/* 1. Hero — matches build plan preview */}
      <section className="relative border-b border-[#C5CBD3]/15 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(197, 203, 211, 0.09) 0%, rgba(7, 7, 10, 0) 70%)",
          }}
        />
        <div className="relative max-w-6xl mx-auto px-6 sm:px-8 py-24 sm:py-32 lg:py-36">
          <div className="max-w-3xl space-y-8">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#A9AFB9]">
              ERP · WEBSITES · CUSTOM SOFTWARE
            </p>

            <h1 className="font-[family-name:var(--font-heading)] text-5xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-[#EEF0F4] leading-[1.05]">
              Software built around
              <br />
              <span className="italic silver-foil-text">how you work.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#A9AFB9] max-w-xl leading-relaxed">
              {siteConfig.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button href="/contact" variant="primary">
                Book a consultation
              </Button>
              <Button href="/#services" variant="secondary">
                See our services
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Services */}
      <section
        id="services"
        className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-32 border-b border-[#C5CBD3]/15"
      >
        <div className="space-y-12">
          <SectionHeading
            eyebrow="Services"
            title="Three ways we help businesses run better."
            description="Every engagement starts with your actual operations—not a pre-packaged template. Explore a service or start an enquiry directly."
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {services.map((service) => {
              const Icon = serviceIcons[service.slug];
              return (
                <Card
                  key={service.slug}
                  className="flex flex-col justify-between gap-8"
                >
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-[#C5CBD3]/15 pb-4">
                      <span className="text-xs font-medium tracking-[0.2em] text-[#C5CBD3]">
                        {service.index}
                      </span>
                      <Icon
                        className="w-5 h-5 text-[#C5CBD3]"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-[family-name:var(--font-heading)] text-3xl font-normal text-[#EEF0F4]">
                        {service.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
                        {service.summary}
                      </p>
                    </div>

                    <ul className="space-y-2.5 pt-2">
                      {service.outcomes.map((outcome) => (
                        <li
                          key={outcome}
                          className="flex items-start gap-2.5 text-sm text-[#EEF0F4]/90"
                        >
                          <Check
                            className="w-4 h-4 text-[#C5CBD3] shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6 border-t border-[#C5CBD3]/15 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      href={service.href}
                      className="min-h-[44px] inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#C5CBD3] hover:text-[#F4F6F9] transition-colors"
                    >
                      <span>Explore {service.shortTitle}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>

                    <Link
                      href={service.enquiryHref}
                      className="min-h-[44px] inline-flex items-center px-4 border border-[#C5CBD3]/30 text-xs font-semibold uppercase tracking-[0.14em] text-[#EEF0F4] hover:border-[#C5CBD3] transition-colors"
                    >
                      Enquire
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Process */}
      <section
        id="process"
        className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-32 border-b border-[#C5CBD3]/15"
      >
        <div className="space-y-12">
          <SectionHeading
            eyebrow="Process"
            title="Clear steps from discovery to support."
            description="No black-box timelines. You see working software every week and know exactly what happens next."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((item) => (
              <Card key={item.step} className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#C5CBD3]/15 pb-3">
                  <span className="text-xs font-medium tracking-[0.2em] text-[#C5CBD3]">
                    {item.step}
                  </span>
                  <span className="text-xs text-[#A9AFB9]">{item.detail}</span>
                </div>
                <h3 className="font-[family-name:var(--font-heading)] text-2xl font-normal text-[#EEF0F4]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#A9AFB9] leading-relaxed">
                  {item.description}
                </p>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            {trustPillars.map((pillar) => (
              <div
                key={pillar.title}
                className="border-t border-[#C5CBD3]/20 pt-6 space-y-2"
              >
                <h3 className="text-base font-medium text-[#EEF0F4]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#A9AFB9] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Consultation CTA */}
      <section className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-28">
        <div className="bg-[#0F1014] border border-[#C5CBD3]/20 p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#C5CBD3]">
              Start a conversation
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl sm:text-5xl font-normal text-[#EEF0F4] leading-[1.1]">
              Tell us what your team is trying to solve.
            </h2>
            <p className="text-base text-[#A9AFB9] leading-relaxed">
              Share a short brief in under two minutes or message us on WhatsApp.
              We reply {siteConfig.replyTime.toLowerCase()} with clear next steps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Button href="/contact" variant="primary">
              Book a consultation
            </Button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 border border-[#C5CBD3]/35 text-xs font-semibold uppercase tracking-[0.14em] text-[#EEF0F4] hover:border-[#C5CBD3] hover:bg-[#07070A] transition-colors"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

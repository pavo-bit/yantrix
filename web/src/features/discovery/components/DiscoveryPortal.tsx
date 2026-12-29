import { MessageSquare } from "lucide-react";
import { EnquiryForm } from "@/features/enquiry/EnquiryForm";
import { siteConfig } from "@/content/site";

export function DiscoveryPortal() {
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
    "Hi Yantrix, I would like to discuss a project."
  )}`;

  return (
    <section
      id="discovery"
      className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-28"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#C5CBD3]">
            Start a conversation
          </p>
          <h2 className="font-[family-name:var(--font-heading)] text-4xl sm:text-5xl font-normal text-[#EEF0F4] leading-[1.1]">
            Tell us what your team is trying to solve.
          </h2>
          <p className="text-base text-[#A9AFB9] leading-relaxed">
            Share a short brief in three quick steps or message us directly on
            WhatsApp. We reply {siteConfig.replyTime.toLowerCase()} with clear
            next steps.
          </p>

          <div className="pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 border border-[#C5CBD3]/35 text-xs font-semibold uppercase tracking-[0.14em] text-[#EEF0F4] hover:border-[#C5CBD3] hover:bg-[#0F1014] transition-colors"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Message on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}

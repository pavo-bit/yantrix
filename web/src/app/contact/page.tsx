import type { Metadata } from "next";
import { Mail, MessageSquare, Phone, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { EnquiryForm } from "@/features/enquiry/EnquiryForm";
import { siteConfig } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Book a consultation with Yantrix for ERP systems, business websites or custom software. Reply within 1 business day.",
};

interface ContactPageProps {
  searchParams: Promise<{ service?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const { service } = await searchParams;
  const whatsappUrl = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
    "Hi Yantrix, I would like to book a consultation."
  )}`;

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-28 space-y-16">
      <section className="max-w-2xl space-y-4">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#C5CBD3]">
          Contact
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-5xl sm:text-6xl font-normal text-[#EEF0F4] leading-[1.08]">
          Book a consultation.
        </h1>
        <p className="text-base sm:text-lg text-[#A9AFB9] leading-relaxed">
          Share a few details about what you need built. We review every enquiry
          personally and reply {siteConfig.replyTime.toLowerCase()}.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          <EnquiryForm initialService={service} />
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <Card className="space-y-6">
            <h2 className="font-[family-name:var(--font-heading)] text-2xl font-normal text-[#EEF0F4]">
              Prefer a direct conversation?
            </h2>

            <div className="space-y-4 text-sm sm:text-base">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 min-h-[44px] text-[#EEF0F4] hover:text-[#C5CBD3] transition-colors"
              >
                <MessageSquare className="w-5 h-5 text-[#C5CBD3] shrink-0" aria-hidden="true" />
                <span>Message on WhatsApp</span>
              </a>

              <a
                href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}
                className="flex items-center gap-3 min-h-[44px] text-[#EEF0F4] hover:text-[#C5CBD3] transition-colors"
              >
                <Phone className="w-5 h-5 text-[#C5CBD3] shrink-0" aria-hidden="true" />
                <span>{siteConfig.phone}</span>
              </a>

              <a
                href={`mailto:${siteConfig.email}`}
                className="flex items-center gap-3 min-h-[44px] text-[#EEF0F4] hover:text-[#C5CBD3] transition-colors"
              >
                <Mail className="w-5 h-5 text-[#C5CBD3] shrink-0" aria-hidden="true" />
                <span>{siteConfig.email}</span>
              </a>
            </div>

            <div className="pt-4 border-t border-[#C5CBD3]/15 flex items-center gap-3 text-sm text-[#A9AFB9]">
              <Clock className="w-4 h-4 text-[#C5CBD3] shrink-0" aria-hidden="true" />
              <span>Typical reply time: {siteConfig.replyTime}</span>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Phone, MessageCircle, Mail, MapPin } from "lucide-react";
import { FloatingCard } from "@/features/card/FloatingCard";
import { SectionReveal } from "@/features/card/SectionReveal";
import { useMotion } from "@/features/card/MotionContext";
import { EnquiryForm } from "@/features/enquiry/EnquiryForm";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  STUDIO_ADDRESS,
  WHATSAPP_NUMBER,
  getPhoneHref,
  getWhatsAppHref,
} from "@/lib/siteConfig";

export function ContactSection() {
  const router = useRouter();
  const { paused } = useMotion();
  const hasWhatsApp = Boolean(WHATSAPP_NUMBER.trim());
  const waHref = getWhatsAppHref();
  const phoneHref = getPhoneHref();

  const openPrivacy = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (!paused && doc.startViewTransition) {
      e.preventDefault();
      doc.startViewTransition(() => router.push("/privacy"));
    }
  };

  return (
    <section id="contact" className="py-16 lg:py-28 pb-28 lg:pb-28 px-4 md:px-8 border-t border-[#D6DEEC]/10">
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Direct contact info */}
          <SectionReveal className="lg:col-span-5 space-y-6">
            <p className="label-text font-medium uppercase tracking-[0.14em] text-[#A3ACBB]">
              Contact
            </p>
            <h2 className="section-heading">Tell us what you need.</h2>
            <p className="body-text text-[#A3ACBB]">
              Share your requirement in two quick steps. We review every enquiry personally and reply with clear next steps.
            </p>

            <ul className="space-y-4 pt-2 body-text text-[#F1F4F8]">
              {CONTACT_PHONE && (
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#D6DEEC] shrink-0" aria-hidden />
                  <a href={phoneHref} className="hover:underline underline-offset-4">
                    {CONTACT_PHONE}
                  </a>
                </li>
              )}
              {hasWhatsApp && (
                <li className="flex items-center gap-3">
                  <MessageCircle className="w-5 h-5 text-[#D6DEEC] shrink-0" aria-hidden />
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline underline-offset-4"
                  >
                    Message on WhatsApp
                  </a>
                </li>
              )}
              {CONTACT_EMAIL && (
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#D6DEEC] shrink-0" aria-hidden />
                  <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline underline-offset-4">
                    {CONTACT_EMAIL}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-3 text-[#A3ACBB]">
                <MapPin className="w-5 h-5 text-[#D6DEEC] shrink-0" aria-hidden />
                <span>{STUDIO_ADDRESS}</span>
              </li>
            </ul>
          </SectionReveal>

          {/* Right: Card becomes the Enquiry Form */}
          <SectionReveal className="lg:col-span-7" delayMs={60}>
            <FloatingCard>
              <EnquiryForm />
            </FloatingCard>
          </SectionReveal>
        </div>

        {/* Footer */}
        <footer className="pt-8 border-t border-[#D6DEEC]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 label-text text-[#A3ACBB]">
          <span>Yantrix · Built in Odisha</span>
          <div className="flex items-center gap-6">
            <Link href="/privacy" onClick={openPrivacy} className="hover:text-[#F1F4F8] py-1">
              Privacy policy
            </Link>
            <a href="#hero" className="hover:text-[#F1F4F8] py-1">
              Back to top
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}

"use client";

import { Phone, MessageCircle, FileText } from "lucide-react";
import { getPhoneHref, getWhatsAppHref } from "@/lib/siteConfig";

export function MobileBottomBar() {
  const phoneHref = getPhoneHref();
  const waHref = getWhatsAppHref();

  return (
    <div
      role="region"
      aria-label="Quick contact"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-nav rounded-none border-x-0 border-b-0 px-3 py-2 flex items-center justify-around gap-2"
    >
      <a
        href={phoneHref}
        className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-[#D6DEEC]/25 text-[14px] font-medium text-[#F1F4F8]"
      >
        <Phone className="w-4 h-4" aria-hidden />
        <span>Call</span>
      </a>

      <a
        href={waHref}
        target={waHref.startsWith("http") ? "_blank" : undefined}
        rel={waHref.startsWith("http") ? "noopener noreferrer" : undefined}
        className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-[#D6DEEC]/25 text-[14px] font-medium text-[#F1F4F8]"
      >
        <MessageCircle className="w-4 h-4" aria-hidden />
        <span>WhatsApp</span>
      </a>

      <a
        href="#contact"
        className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#D6DEEC] text-[#05070D] text-[14px] font-medium"
      >
        <FileText className="w-4 h-4" aria-hidden />
        <span>Enquire</span>
      </a>
    </div>
  );
}

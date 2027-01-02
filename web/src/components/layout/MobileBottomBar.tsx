"use client";

import { Phone, MessageCircle, FileText, Layers, Briefcase } from "lucide-react";
import {
  CONTACT_PHONE,
  WHATSAPP_NUMBER,
  getPhoneHref,
  getWhatsAppHref,
} from "@/lib/siteConfig";

export function MobileBottomBar() {
  const hasPhone = Boolean(CONTACT_PHONE.trim());
  const hasWhatsApp = Boolean(WHATSAPP_NUMBER.trim());

  return (
    <div
      role="region"
      aria-label="Quick navigation and contact"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-nav rounded-none border-x-0 border-b-0 px-3 py-2 flex items-center justify-around gap-2"
    >
      {hasPhone ? (
        <a
          href={getPhoneHref()}
          className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-[#D6DEEC]/25 label-text font-medium text-[#F1F4F8]"
        >
          <Phone className="w-4 h-4" aria-hidden />
          <span>Call</span>
        </a>
      ) : (
        <a
          href="#services"
          className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-[#D6DEEC]/25 label-text font-medium text-[#F1F4F8]"
        >
          <Layers className="w-4 h-4" aria-hidden />
          <span>Services</span>
        </a>
      )}

      {hasWhatsApp ? (
        <a
          href={getWhatsAppHref()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-[#D6DEEC]/25 label-text font-medium text-[#F1F4F8]"
        >
          <MessageCircle className="w-4 h-4" aria-hidden />
          <span>WhatsApp</span>
        </a>
      ) : (
        <a
          href="#work"
          className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-[#D6DEEC]/25 label-text font-medium text-[#F1F4F8]"
        >
          <Briefcase className="w-4 h-4" aria-hidden />
          <span>Work</span>
        </a>
      )}

      <a
        href="#contact"
        className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#D6DEEC] text-[#05070D] label-text font-medium"
      >
        <FileText className="w-4 h-4" aria-hidden />
        <span>Enquire</span>
      </a>
    </div>
  );
}

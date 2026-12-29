import { getPublicWebUrl } from "@/lib/env";

export interface SiteConfig {
  brandName: string;
  wordmark: string;
  tagline: string;
  domain: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  location: string;
  replyTime: string;
  navLinks: Array<{ label: string; href: string }>;
  footerLinks: Array<{ label: string; href: string }>;
}

export const siteConfig: SiteConfig = {
  brandName: "Yantrix",
  wordmark: "Y A N T R I X",
  tagline:
    "Yantrix designs and builds ERP systems, business websites and custom applications, from the first conversation to launch and support.",
  domain: getPublicWebUrl(),
  email: "hello@yantrix.in",
  phone: "+91 98000 00000",
  whatsappNumber: "919800000000",
  location: "India",
  replyTime: "Within 1 business day",
  navLinks: [
    { label: "Services", href: "/#services" },
    { label: "Process", href: "/#process" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  footerLinks: [
    { label: "ERP Systems", href: "/erp" },
    { label: "Business Websites", href: "/websites" },
    { label: "Custom Software", href: "/software" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy", href: "/privacy" },
  ],
};

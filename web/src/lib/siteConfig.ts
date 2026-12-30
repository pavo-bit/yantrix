export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const CONTACT_PHONE = process.env.NEXT_PUBLIC_CONTACT_PHONE || "";
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
export const STUDIO_ADDRESS = process.env.NEXT_PUBLIC_STUDIO_ADDRESS || "Odisha, India";

export function getWhatsAppHref(text = "Hello Yantrix, I would like to discuss a project.") {
  const digits = WHATSAPP_NUMBER.replace(/[^\d]/g, "");
  if (!digits) return "#contact";
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function getPhoneHref() {
  const clean = CONTACT_PHONE.replace(/[^\d+]/g, "");
  return clean ? `tel:${clean}` : "#contact";
}

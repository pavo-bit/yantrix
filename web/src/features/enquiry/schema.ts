export const SERVICE_OPTIONS = [
  { value: "erp", label: "ERP Systems" },
  { value: "websites", label: "Business Websites" },
  { value: "software", label: "Custom Software" },
] as const;

export const BUDGET_OPTIONS = [
  "Under ₹1.5L",
  "₹1.5L – ₹4L",
  "₹4L – ₹10L",
  "₹10L+",
  "Not sure yet",
] as const;

export const TIMELINE_OPTIONS = [
  "Immediate (this month)",
  "1 – 3 months",
  "3 – 6 months",
  "Exploring options",
] as const;

export interface EnquiryPayload {
  service: string;
  budget: string;
  timeline: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  consent: boolean;
  website?: string; // Honeypot
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEnquiryPayload(raw: unknown): {
  data?: Omit<EnquiryPayload, "website">;
  fieldErrors?: Record<string, string>;
} {
  if (!raw || typeof raw !== "object") {
    return { fieldErrors: { form: "Invalid submission payload." } };
  }

  const body = raw as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const service = typeof body.service === "string" ? body.service.trim() : "";
  const budget = typeof body.budget === "string" ? body.budget.trim() : "";
  const timeline = typeof body.timeline === "string" ? body.timeline.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const company = typeof body.company === "string" ? body.company.trim() : "";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";
  const consent = body.consent === true;

  if (!SERVICE_OPTIONS.some((opt) => opt.value === service || opt.label === service)) {
    errors.service = "Please select the service you need.";
  }
  if (!budget || budget.length > 80) {
    errors.budget = "Please select an estimated budget range.";
  }
  if (!timeline || timeline.length > 80) {
    errors.timeline = "Please select a target timeline.";
  }
  if (name.length < 2 || name.length > 120) {
    errors.name = "Please enter your full name (2 to 120 characters).";
  }
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    errors.email = "Please enter a valid work or personal email address.";
  }
  if (phone.length > 30) {
    errors.phone = "Phone number must be under 30 characters.";
  }
  if (company.length > 120) {
    errors.company = "Company name must be under 120 characters.";
  }
  if (notes.length > 2000) {
    errors.notes = "Project notes must be under 2,000 characters.";
  }
  if (!consent) {
    errors.consent = "Please confirm you agree to our privacy notice.";
  }

  if (Object.keys(errors).length > 0) {
    return { fieldErrors: errors };
  }

  return {
    data: {
      service,
      budget,
      timeline,
      name,
      email,
      phone,
      company,
      notes,
      consent,
    },
  };
}

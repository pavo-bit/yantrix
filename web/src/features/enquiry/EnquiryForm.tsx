"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import {
  BUDGET_OPTIONS,
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
} from "@/features/enquiry/schema";
import { siteConfig } from "@/content/site";

interface EnquiryFormProps {
  initialService?: string;
}

const inputClasses =
  "w-full min-h-[44px] bg-[#07070A] border border-[#C5CBD3]/25 px-4 py-3 text-base text-[#EEF0F4] placeholder:text-[#A9AFB9]/60 rounded-none focus:border-[#C5CBD3] focus:outline-none transition-colors";

export function EnquiryForm({ initialService }: EnquiryFormProps) {
  const validInitialService = SERVICE_OPTIONS.some(
    (opt) => opt.value === initialService
  )
    ? initialService!
    : "erp";

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [service, setService] = useState(validInitialService);
  const [budget, setBudget] = useState<string>(BUDGET_OPTIONS[1]);
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(""); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validateStep1 = () => {
    const errors: Record<string, string> = {};
    if (!service) errors.service = "Please select a service.";
    if (!budget) errors.budget = "Please select a budget range.";
    if (!timeline) errors.timeline = "Please select a timeline.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    setFormError("");
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2) {
      setFieldErrors({});
      setStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service,
          budget,
          timeline,
          company,
          notes,
          name,
          email,
          phone,
          consent,
          website,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || "Please check your details and try again.");
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setFieldErrors(data.fieldErrors);
        }
        return;
      }

      setSubmitted(true);
    } catch {
      setFormError(
        "Network error while sending your enquiry. Your answers are preserved—please try again or message us on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="bg-[#0F1014] border border-[#C5CBD3]/30 p-8 sm:p-10 space-y-6"
      >
        <div className="flex items-center gap-3 text-[#EEF0F4]">
          <CheckCircle2 className="w-6 h-6 text-[#C5CBD3]" aria-hidden="true" />
          <h2 className="font-[family-name:var(--font-heading)] text-3xl font-normal">
            Enquiry received
          </h2>
        </div>
        <p className="text-base text-[#A9AFB9] leading-relaxed">
          Thank you, {name}. We have received your brief for{" "}
          <span className="text-[#EEF0F4]">
            {SERVICE_OPTIONS.find((s) => s.value === service)?.label || service}
          </span>{" "}
          and will reply <span className="text-[#EEF0F4]">{siteConfig.replyTime.toLowerCase()}</span> at{" "}
          <span className="text-[#EEF0F4]">{email}</span>.
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setSubmitted(false);
            setStep(1);
            setNotes("");
            setConsent(false);
          }}
        >
          Send another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-[#0F1014] border border-[#C5CBD3]/20 p-6 sm:p-10 space-y-8"
    >
      {/* Step indicator */}
      <div className="flex items-center justify-between border-b border-[#C5CBD3]/15 pb-4">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#C5CBD3]">
          Step {step} of 3
        </p>
        <div className="flex items-center gap-2" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-1.5 w-8 transition-colors ${
                n <= step ? "bg-[#C5CBD3]" : "bg-[#C5CBD3]/20"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Honeypot field — hidden from users and screen readers */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <fieldset className="space-y-3">
            <legend className="text-xs font-medium uppercase tracking-[0.16em] text-[#C5CBD3]">
              What do you need built? <span aria-hidden="true">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {SERVICE_OPTIONS.map((option) => {
                const selected = service === option.value;
                return (
                  <label
                    key={option.value}
                    className={`min-h-[44px] flex items-center justify-center px-4 py-3 border text-sm font-medium cursor-pointer transition-colors ${
                      selected
                        ? "border-[#F4F6F9] bg-[#C5CBD3]/15 text-[#EEF0F4]"
                        : "border-[#C5CBD3]/20 bg-[#07070A] text-[#A9AFB9] hover:border-[#C5CBD3]/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="service"
                      value={option.value}
                      checked={selected}
                      onChange={() => setService(option.value)}
                      className="sr-only"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
            {fieldErrors.service && (
              <p role="alert" className="text-xs text-[#F4F6F9]">
                {fieldErrors.service}
              </p>
            )}
          </fieldset>

          <Field
            id="enquiry-budget"
            label="Estimated Budget (INR)"
            required
            error={fieldErrors.budget}
          >
            <select
              id="enquiry-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className={inputClasses}
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#0F1014]">
                  {opt}
                </option>
              ))}
            </select>
          </Field>

          <Field
            id="enquiry-timeline"
            label="Target Timeline"
            required
            error={fieldErrors.timeline}
          >
            <select
              id="enquiry-timeline"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              className={inputClasses}
            >
              {TIMELINE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#0F1014]">
                  {opt}
                </option>
              ))}
            </select>
          </Field>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <Field
            id="enquiry-company"
            label="Company or Business Name"
            hint="Optional"
            error={fieldErrors.company}
          >
            <input
              id="enquiry-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className={inputClasses}
              placeholder="e.g. Acme Manufacturing Pvt Ltd"
            />
          </Field>

          <Field
            id="enquiry-notes"
            label="What are you looking to solve?"
            hint="A few sentences about your workflow, current tools, or goals."
            error={fieldErrors.notes}
          >
            <textarea
              id="enquiry-notes"
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputClasses}
              placeholder="Tell us what is slowing your team down or what you want to launch..."
            />
          </Field>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <Field
            id="enquiry-name"
            label="Your Name"
            required
            error={fieldErrors.name}
          >
            <input
              id="enquiry-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              className={inputClasses}
              placeholder="Full name"
            />
          </Field>

          <Field
            id="enquiry-email"
            label="Email Address"
            required
            error={fieldErrors.email}
          >
            <input
              id="enquiry-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              className={inputClasses}
              placeholder="you@company.com"
            />
          </Field>

          <Field
            id="enquiry-phone"
            label="Phone or WhatsApp Number"
            hint="Optional — helpful if you prefer a quick call or WhatsApp."
            error={fieldErrors.phone}
          >
            <input
              id="enquiry-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClasses}
              placeholder="+91 98..."
            />
          </Field>

          <div className="space-y-2 pt-2">
            <label className="flex items-start gap-3 cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 w-5 h-5 accent-[#C5CBD3] shrink-0"
              />
              <span className="text-sm text-[#A9AFB9] leading-relaxed">
                I agree to Yantrix storing these details to respond to my
                enquiry, as described in the{" "}
                <Link
                  href="/privacy"
                  className="text-[#EEF0F4] underline underline-offset-4 hover:text-[#C5CBD3]"
                >
                  Privacy Notice
                </Link>
                .
              </span>
            </label>
            {fieldErrors.consent && (
              <p role="alert" className="text-xs text-[#F4F6F9]">
                {fieldErrors.consent}
              </p>
            )}
          </div>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="border border-[#C5CBD3]/40 bg-[#07070A] p-4 text-sm text-[#EEF0F4]"
        >
          {formError}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#C5CBD3]/15">
        {step > 1 ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back</span>
          </Button>
        ) : (
          <span className="text-xs text-[#A9AFB9]">
            Replies {siteConfig.replyTime.toLowerCase()}
          </span>
        )}

        {step < 3 ? (
          <Button type="button" variant="primary" onClick={handleNext}>
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? "Sending..." : "Submit enquiry"}
          </Button>
        )}
      </div>
    </form>
  );
}

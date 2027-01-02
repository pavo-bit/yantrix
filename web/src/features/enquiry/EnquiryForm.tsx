"use client";

import { useState } from "react";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/api";
import { WHATSAPP_NUMBER, getWhatsAppHref } from "@/lib/siteConfig";
import { useMotion, type ServiceChoice } from "@/features/card/MotionContext";

const SERVICE_OPTIONS: ServiceChoice[] = ["ERP", "Website", "Custom Software", "Not sure"];
const BUDGET_OPTIONS = [
  "Under ₹50,000",
  "₹50,000 to 2 lakh",
  "2 to 10 lakh",
  "Above 10 lakh",
  "Not sure",
];

export function EnquiryForm() {
  const { selectedService, setSelectedService } = useMotion();
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [budget, setBudget] = useState("Not sure");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const handleNext = () => {
    setError(null);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!/^[+\d\s()-]{7,24}$/.test(phone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address or leave it blank.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          services: selectedService,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          company: company.trim() || undefined,
          budget,
          message: message.trim() || undefined,
          website,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSuccessId(data.id || "received");
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not send your enquiry right now. You can try again or message us on WhatsApp.");
      }
    } catch {
      setError("Could not reach the server. Your details are still here — please try again or message us on WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  const hasWhatsApp = Boolean(WHATSAPP_NUMBER.trim());
  const waHref = getWhatsAppHref(
    `Hello Yantrix, I am ${name || "inquiring"} regarding ${selectedService}.`
  );

  if (successId) {
    return (
      <div className="space-y-4 py-4">
        <p className="text-[14px] font-medium text-[#D6DEEC]">Enquiry received</p>
        <h3 className="font-display text-3xl md:text-4xl font-medium text-[#F1F4F8]">
          Thank you, {name}.
        </h3>
        <p className="text-[16px] text-[#A3ACBB]">
          We have noted your request for {selectedService} and will contact you on {phone}.
        </p>
        <button
          type="button"
          onClick={() => {
            setSuccessId(null);
            setStep(1);
            setMessage("");
          }}
          className="btn-secondary cursor-pointer"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="flex items-center justify-between text-[14px] text-[#A3ACBB]">
        <span>Step {step} of 2</span>
        <span>{step === 1 ? "Select a service" : "Your contact details"}</span>
      </div>

      {/* Honeypot spam trap */}
      <div className="hidden" aria-hidden="true">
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

      {step === 1 ? (
        <div className="space-y-5">
          <fieldset>
            <legend className="font-display text-3xl font-medium text-[#F1F4F8] mb-4">
              What do you need help with?
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICE_OPTIONS.map((option) => {
                const active = selectedService === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedService(option)}
                    className={`min-h-[48px] px-4 rounded-xl border text-left text-[16px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-[#D6DEEC] bg-[#D6DEEC] text-[#05070D]"
                        : "border-[#D6DEEC]/25 bg-[#05070D]/60 text-[#F1F4F8] hover:border-[#D6DEEC]/60"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="button" onClick={handleNext} className="btn-primary cursor-pointer">
              Continue
            </button>
            {hasWhatsApp && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="enquiry-name" className="block text-[14px] font-medium text-[#A3ACBB] mb-1.5">
                Name *
              </label>
              <input
                id="enquiry-name"
                type="text"
                autoComplete="name"
                maxLength={100}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full min-h-[48px] rounded-xl border border-[#D6DEEC]/25 bg-[#05070D] px-4 text-[16px] text-[#F1F4F8] placeholder:text-[#A3ACBB]/50"
              />
            </div>

            <div>
              <label htmlFor="enquiry-phone" className="block text-[14px] font-medium text-[#A3ACBB] mb-1.5">
                Phone *
              </label>
              <input
                id="enquiry-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={24}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="w-full min-h-[48px] rounded-xl border border-[#D6DEEC]/25 bg-[#05070D] px-4 text-[16px] text-[#F1F4F8] placeholder:text-[#A3ACBB]/50"
              />
            </div>

            <div>
              <label htmlFor="enquiry-email" className="block text-[14px] font-medium text-[#A3ACBB] mb-1.5">
                Email (optional)
              </label>
              <input
                id="enquiry-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full min-h-[48px] rounded-xl border border-[#D6DEEC]/25 bg-[#05070D] px-4 text-[16px] text-[#F1F4F8] placeholder:text-[#A3ACBB]/50"
              />
            </div>

            <div>
              <label htmlFor="enquiry-company" className="block text-[14px] font-medium text-[#A3ACBB] mb-1.5">
                Company (optional)
              </label>
              <input
                id="enquiry-company"
                type="text"
                autoComplete="organization"
                maxLength={120}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Business name"
                className="w-full min-h-[48px] rounded-xl border border-[#D6DEEC]/25 bg-[#05070D] px-4 text-[16px] text-[#F1F4F8] placeholder:text-[#A3ACBB]/50"
              />
            </div>
          </div>

          <div>
            <label htmlFor="enquiry-budget" className="block text-[14px] font-medium text-[#A3ACBB] mb-1.5">
              Estimated budget (optional)
            </label>
            <select
              id="enquiry-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full min-h-[48px] rounded-xl border border-[#D6DEEC]/25 bg-[#05070D] px-4 text-[16px] text-[#F1F4F8]"
            >
              {BUDGET_OPTIONS.map((b) => (
                <option key={b} value={b} className="bg-[#05070D] text-[#F1F4F8]">
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="enquiry-message" className="block text-[14px] font-medium text-[#A3ACBB] mb-1.5">
              Brief details (optional)
            </label>
            <textarea
              id="enquiry-message"
              rows={3}
              maxLength={1500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your team, workflow, or timeline"
              className="w-full rounded-xl border border-[#D6DEEC]/25 bg-[#05070D] p-4 text-[16px] text-[#F1F4F8] placeholder:text-[#A3ACBB]/50"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-[15px] text-red-200"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep(1);
              }}
              className="btn-secondary cursor-pointer"
            >
              Back
            </button>
            <button type="submit" disabled={loading} className="btn-primary cursor-pointer disabled:opacity-60">
              {loading ? "Sending..." : "Send enquiry"}
            </button>
            {hasWhatsApp && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[14px] font-medium text-[#D6DEEC] underline underline-offset-4 py-2 px-2"
              >
                Or use WhatsApp
              </a>
            )}
          </div>

          <p className="text-[14px] text-[#A3ACBB]">
            Your details are only used to reply to your enquiry.{" "}
            <Link href="/privacy" className="text-[#D6DEEC] underline underline-offset-4">
              Read our privacy policy
            </Link>
            .
          </p>
        </div>
      )}
    </form>
  );
}

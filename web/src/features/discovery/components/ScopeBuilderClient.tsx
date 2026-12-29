"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { springs } from "@/components/motion/springs";
import { API_BASE_URL } from "@/lib/api";

const CAPABILITY_SUGGESTIONS = [
  "WebGL / 3D Experience",
  "Next.js Platform",
  "AI Systems",
  "Backend & APIs",
  "Design System",
];

export function ScopeBuilderClient() {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    services: "",
    budget: "",
    timeline: "",
    name: "",
    email: "",
  });

  const validateCurrentStep = () => {
    if (step === 1 && !formData.services.trim()) {
      setError("Please describe or select at least one capability.");
      return false;
    }
    if (step === 2 && !formData.budget) {
      setError("Please select an allocated budget range.");
      return false;
    }
    if (step === 3 && !formData.timeline.trim()) {
      setError("Please specify your target launch timeline.");
      return false;
    }
    if (step === 4) {
      if (!formData.name.trim() || !formData.email.trim()) {
        setError("Please provide both your name and email address.");
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
        setError("Please enter a valid email address.");
        return false;
      }
    }
    setError(null);
    return true;
  };

  const nextStep = () => {
    if (!validateCurrentStep()) return;
    setDirection(1);
    setStep((s) => Math.min(s + 1, 4));
  };

  const prevStep = () => {
    setError(null);
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 1));
  };

  const toggleSuggestion = (item: string) => {
    setError(null);
    const current = formData.services
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.includes(item);
    const updated = exists
      ? current.filter((s) => s !== item)
      : [...current, item];
    setFormData({ ...formData, services: updated.join(", ") });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Pressing Enter on an earlier step moves forward instead of sending a half-filled form
    if (step < 4) {
      nextStep();
      return;
    }
    if (!validateCurrentStep()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Submission failed. Please check your inputs and try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to reach the server. Please verify the API is running.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      services: "",
      budget: "",
      timeline: "",
      name: "",
      email: "",
    });
    setStep(1);
    setSuccess(false);
    setError(null);
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={springs.soft}
        className="flex flex-col items-center justify-center h-full text-center text-white gap-6"
      >
        <h3 className="font-editorial text-5xl">INQUIRY RECEIVED</h3>
        <p className="font-mono text-sm text-[var(--color-muted-silver)] max-w-md">
          We will be in touch shortly to schedule your discovery call.
        </p>
        <button
          type="button"
          onClick={resetForm}
          className="font-mono text-xs uppercase tracking-widest text-[var(--color-electric-cyan)] hover:text-white transition-colors cursor-pointer"
        >
          [ Start Another Inquiry ]
        </button>
      </motion.div>
    );
  }

  return (
    <div className="relative w-full max-w-2xl mx-auto flex flex-col justify-center text-white">
      {/* Step Counter & Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-muted-silver)] mb-3">
          <span>Step 0{step} / 04</span>
          <span>{Math.round((step / 4) * 100)}%</span>
        </div>
        <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="silver-fill h-full"
            initial={false}
            animate={{ width: `${(step / 4) * 100}%` }}
            transition={springs.soft}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          variants={{
            enter: (d: number) => ({ opacity: 0, x: d * 48, filter: "blur(6px)" }),
            center: { opacity: 1, x: 0, filter: "blur(0px)" },
            exit: (d: number) => ({ opacity: 0, x: d * -48, filter: "blur(6px)", transition: { duration: 0.18 } }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={springs.snappy}
        >
        {/* Step 1: Services */}
        {step === 1 && (
          <div>
            <h3 className="font-editorial text-4xl mb-6">
              What capabilities do you require?
            </h3>
            <div className="flex flex-wrap gap-2 mb-6">
              {CAPABILITY_SUGGESTIONS.map((item) => {
                const active = formData.services
                  .split(",")
                  .map((s) => s.trim())
                  .includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleSuggestion(item)}
                    className={`font-mono text-xs uppercase tracking-wider px-3 py-1.5 rounded-sm border transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--color-electric-cyan)] bg-[var(--color-electric-cyan)]/15 text-white"
                        : "border-white/15 text-[var(--color-muted-silver)] hover:border-white/40"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              placeholder="e.g. WebGL Experience, Fullstack E-Commerce"
              aria-label="Required Services"
              maxLength={500}
              className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors"
              value={formData.services}
              onChange={(e) => {
                setError(null);
                setFormData({ ...formData, services: e.target.value });
              }}
            />
          </div>
        )}

        {/* Step 2: Budget */}
        {step === 2 && (
          <div>
            <h3 className="font-editorial text-4xl mb-6">
              What is your allocated budget?
            </h3>
            <select
              aria-label="Allocated Budget"
              className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors appearance-none"
              value={formData.budget}
              onChange={(e) => {
                setError(null);
                setFormData({ ...formData, budget: e.target.value });
              }}
            >
              <option value="" disabled className="text-black">
                Select a range
              </option>
              <option value="5k-15k" className="text-black">
                $5k - $15k
              </option>
              <option value="15k-50k" className="text-black">
                $15k - $50k
              </option>
              <option value="50k+" className="text-black">
                $50k+
              </option>
            </select>
          </div>
        )}

        {/* Step 3: Timeline */}
        {step === 3 && (
          <div>
            <h3 className="font-editorial text-4xl mb-6">
              When do you need this launched?
            </h3>
            <input
              type="text"
              placeholder="e.g. Q4 2026, ASAP"
              aria-label="Target Timeline"
              maxLength={100}
              className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors"
              value={formData.timeline}
              onChange={(e) => {
                setError(null);
                setFormData({ ...formData, timeline: e.target.value });
              }}
            />
          </div>
        )}

        {/* Step 4: Contact */}
        {step === 4 && (
          <div>
            <h3 className="font-editorial text-4xl mb-6">
              Who shall we contact?
            </h3>
            <input
              type="text"
              placeholder="Name"
              aria-label="Full Name"
              autoComplete="name"
              maxLength={100}
              className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl mb-6 focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors"
              value={formData.name}
              onChange={(e) => {
                setError(null);
                setFormData({ ...formData, name: e.target.value });
              }}
            />
            <input
              type="email"
              placeholder="Email Address"
              aria-label="Email Address"
              autoComplete="email"
              maxLength={254}
              className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors"
              value={formData.email}
              onChange={(e) => {
                setError(null);
                setFormData({ ...formData, email: e.target.value });
              }}
            />
          </div>
        )}

        </motion.div>
        </AnimatePresence>

        {error && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: [-10, 8, -5, 0] }}
            transition={{ duration: 0.4 }}
            role="alert"
            className="font-mono text-xs text-red-400 border border-red-500/30 bg-red-500/10 px-4 py-3 rounded-sm"
          >
            {error}
          </motion.div>
        )}

        {/* Navigation Controls */}
        <div className="flex justify-between pt-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={prevStep}
              className="font-mono text-sm uppercase tracking-widest text-[var(--color-muted-silver)] hover:text-white transition-colors cursor-pointer"
            >
              [ Previous ]
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="font-mono text-sm uppercase tracking-widest hover:text-[var(--color-electric-cyan)] transition-colors cursor-pointer"
            >
              [ Next Step ]
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="font-mono text-sm uppercase tracking-widest text-[var(--color-electric-cyan)] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {loading ? "[ Transmitting... ]" : "[ Submit Inquiry ]"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

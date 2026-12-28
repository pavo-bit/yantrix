"use client";

import { useState } from "react";
import gsap from "gsap";

export function ScopeBuilderClient() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    services: "",
    budget: "",
    timeline: "",
    name: "",
    email: ""
  });

  const nextStep = () => setStep((s) => Math.min(s + 1, 4));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/api/v1/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setSuccess(true);
      } else {
        alert("Submission failed. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-white">
        <h3 className="font-editorial text-5xl mb-4">INQUIRY RECEIVED</h3>
        <p className="font-mono text-[var(--color-muted-silver)]">We will be in touch shortly to schedule your discovery call.</p>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-2xl mx-auto h-full flex flex-col justify-center text-white">
      
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-1 bg-white/10 rounded-full overflow-hidden">
        <div 
          className="h-full bg-[var(--color-electric-cyan)] transition-all duration-500 ease-out"
          style={{ width: `${(step / 4) * 100}%` }}
        />
      </div>

      <form onSubmit={handleSubmit} className="mt-12">
        {/* Step 1: Services */}
        <div className={`transition-opacity duration-500 absolute w-full ${step === 1 ? "opacity-100 z-10" : "opacity-0 pointer-events-none"}`}>
          <h3 className="font-editorial text-4xl mb-6">What capabilities do you require?</h3>
          <input 
            type="text" 
            placeholder="e.g. WebGL Experience, Fullstack E-Commerce"
            aria-label="Required Services"
            className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors"
            value={formData.services}
            onChange={(e) => setFormData({ ...formData, services: e.target.value })}
            required={step === 1}
          />
        </div>

        {/* Step 2: Budget */}
        <div className={`transition-opacity duration-500 absolute w-full ${step === 2 ? "opacity-100 z-10" : "opacity-0 pointer-events-none"}`}>
          <h3 className="font-editorial text-4xl mb-6">What is your allocated budget?</h3>
          <select 
            aria-label="Allocated Budget"
            className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors appearance-none"
            value={formData.budget}
            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
            required={step === 2}
          >
            <option value="" disabled className="text-black">Select a range</option>
            <option value="5k-15k" className="text-black">$5k - $15k</option>
            <option value="15k-50k" className="text-black">$15k - $50k</option>
            <option value="50k+" className="text-black">$50k+</option>
          </select>
        </div>

        {/* Step 3: Timeline */}
        <div className={`transition-opacity duration-500 absolute w-full ${step === 3 ? "opacity-100 z-10" : "opacity-0 pointer-events-none"}`}>
          <h3 className="font-editorial text-4xl mb-6">When do you need this launched?</h3>
          <input 
            type="text" 
            placeholder="e.g. Q4 2026, ASAP"
            aria-label="Target Timeline"
            className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors"
            value={formData.timeline}
            onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
            required={step === 3}
          />
        </div>

        {/* Step 4: Contact */}
        <div className={`transition-opacity duration-500 absolute w-full ${step === 4 ? "opacity-100 z-10" : "opacity-0 pointer-events-none"}`}>
          <h3 className="font-editorial text-4xl mb-6">Who shall we contact?</h3>
          <input 
            type="text" 
            placeholder="Name"
            aria-label="Full Name"
            className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl mb-6 focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required={step === 4}
          />
          <input 
            type="email" 
            placeholder="Email Address"
            aria-label="Email Address"
            className="w-full bg-transparent border-b border-white/20 pb-4 font-mono text-xl focus:outline-none focus:border-[var(--color-electric-platinum)] transition-colors"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required={step === 4}
          />
        </div>

        {/* Navigation Controls */}
        <div className="absolute bottom-0 w-full flex justify-between mt-32 translate-y-32">
          {step > 1 ? (
            <button type="button" onClick={prevStep} className="font-mono text-sm uppercase tracking-widest text-[var(--color-muted-silver)] hover:text-white transition-colors">
              [ Previous ]
            </button>
          ) : <div />}
          
          {step < 4 ? (
            <button type="button" onClick={nextStep} className="font-mono text-sm uppercase tracking-widest hover:text-[var(--color-electric-cyan)] transition-colors">
              [ Next Step ]
            </button>
          ) : (
            <button type="submit" disabled={loading} className="font-mono text-sm uppercase tracking-widest text-[var(--color-electric-cyan)] hover:text-white transition-colors">
              {loading ? "[ Transmitting... ]" : "[ Submit Inquiry ]"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

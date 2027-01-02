"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Menu, X } from "lucide-react";
import { useMotion } from "@/features/card/MotionContext";

const NAV_LINKS = [
  { href: "#services", label: "Services" },
  { href: "#erp", label: "ERP" },
  { href: "#work", label: "Work" },
  { href: "#process", label: "Process" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  const { paused, togglePaused, selectServiceForEnquiry } = useMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="fixed top-4 inset-x-4 md:inset-x-8 z-40">
      <nav
        aria-label="Primary navigation"
        className="glass-nav mx-auto max-w-6xl rounded-full px-3 sm:px-5 md:px-6 h-16 flex items-center justify-between gap-1.5"
      >
        <a
          href="#hero"
          className="font-display text-xl sm:text-2xl font-medium tracking-wide text-[#F1F4F8] whitespace-nowrap shrink-0"
        >
          Yantrix
        </a>

        <ul className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="text-[15px] font-medium text-[#A3ACBB] hover:text-[#F1F4F8] transition-colors py-2"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePaused}
            aria-pressed={paused}
            aria-label={paused ? "Resume motion" : "Pause motion"}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-full border border-[#D6DEEC]/25 text-[14px] text-[#A3ACBB] hover:text-[#F1F4F8] hover:border-[#D6DEEC]/60 transition-colors duration-150 cursor-pointer"
          >
            {paused ? <Play className="w-4 h-4" aria-hidden /> : <Pause className="w-4 h-4" aria-hidden />}
            <span className="hidden sm:inline">{paused ? "Resume motion" : "Pause motion"}</span>
          </button>

          <button
            type="button"
            onClick={() => selectServiceForEnquiry("Not sure")}
            className="hidden md:inline-flex btn-primary cursor-pointer"
          >
            Free consultation
          </button>

          <button
            ref={menuBtnRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#D6DEEC]/25 text-[#F1F4F8] cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" aria-hidden /> : <Menu className="w-5 h-5" aria-hidden />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="mobile-nav-menu"
          className="glass-nav lg:hidden mt-2 mx-auto max-w-6xl rounded-3xl p-4 flex flex-col gap-1 transition-all duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="min-h-[44px] flex items-center px-4 rounded-xl text-[16px] font-medium text-[#F1F4F8] hover:bg-white/5"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              selectServiceForEnquiry("Not sure");
            }}
            className="btn-primary mt-2 w-full cursor-pointer"
          >
            Free consultation
          </button>
        </div>
      )}
    </header>
  );
}

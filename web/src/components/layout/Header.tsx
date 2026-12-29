"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/content/site";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#07070A]/90 backdrop-blur-md border-b border-[#C5CBD3]/15">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center text-sm sm:text-base font-medium tracking-[0.35em] text-[#EEF0F4] hover:text-[#F4F6F9] transition-colors"
        >
          {siteConfig.wordmark}
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8"
        >
          {siteConfig.navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="min-h-[44px] inline-flex items-center text-sm text-[#A9AFB9] hover:text-[#EEF0F4] transition-colors"
            >
              {item.label}
            </Link>
          ))}
          <Button href="/contact" variant="primary">
            Book a consultation
          </Button>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#C5CBD3]/25 text-[#EEF0F4] hover:border-[#C5CBD3] transition-colors"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="md:hidden bg-[#0F1014] border-t border-[#C5CBD3]/15 px-6 py-6 space-y-2"
        >
          {siteConfig.navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex items-center min-h-[44px] text-base text-[#EEF0F4] border-b border-[#C5CBD3]/10"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-4">
            <Button
              href="/contact"
              variant="primary"
              className="w-full"
              onClick={() => setMenuOpen(false)}
            >
              Book a consultation
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { springs } from "@/components/motion/springs";
import { scrollToSection, sectionAnchor } from "@/lib/scroll";

const ITEMS = [
  { id: "hero", label: "Home" },
  { id: "selected-works", label: "Selected Works" },
  { id: "capabilities", label: "Capabilities" },
  { id: "discovery", label: "Discovery" },
];

export function Navbar() {
  const [active, setActive] = useState("hero");
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY.current) > 6) {
        setHidden(y > lastY.current && y > 120);
        lastY.current = y;
      }
      let current = "hero";
      for (const { id } of ITEMS.slice(1)) {
        const el = sectionAnchor(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.5) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    scrollToSection(id);
  };

  return (
    <motion.nav
      aria-label="Primary"
      className="fixed top-4 inset-x-4 md:inset-x-8 z-40"
      initial={{ y: -96, opacity: 0 }}
      animate={{ y: hidden && !open ? -96 : 0, opacity: hidden && !open ? 0 : 1 }}
      transition={springs.soft}
      onFocusCapture={() => setHidden(false)}
    >
      <div className="silver-glass mx-auto max-w-6xl flex items-center justify-between rounded-full px-6 py-2.5">
        <button type="button" onClick={() => go("hero")} className="silver-text font-editorial text-2xl tracking-[0.2em] cursor-pointer">
          YANTRIX
        </button>

        <ul className="hidden md:flex items-center gap-1">
          {ITEMS.map(({ id, label }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => go(id)}
                aria-current={active === id ? "true" : undefined}
                className={`relative px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] cursor-pointer transition-colors duration-300 ${
                  active === id ? "text-[#05070d]" : "text-[var(--color-muted-silver)] hover:text-white"
                }`}
              >
                {active === id && (
                  <motion.span layoutId="nav-pill" transition={springs.snappy} className="silver-fill absolute inset-0 rounded-full" />
                )}
                <span className="relative">{label}</span>
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => setOpen((o) => !o)}
          className="md:hidden flex h-9 w-9 flex-col items-center justify-center gap-1.5 cursor-pointer"
        >
          <motion.span className="h-px w-5 bg-white" animate={open ? { rotate: 45, y: 3.5 } : { rotate: 0, y: 0 }} transition={springs.snappy} />
          <motion.span className="h-px w-5 bg-white" animate={open ? { rotate: -45, y: -3.5 } : { rotate: 0, y: 0 }} transition={springs.snappy} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.ul
            className="silver-glass md:hidden mt-2 rounded-3xl p-3 origin-top"
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={springs.snappy}
          >
            {ITEMS.map(({ id, label }, i) => (
              <motion.li key={id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ ...springs.snappy, delay: i * 0.05 }}>
                <button
                  type="button"
                  onClick={() => go(id)}
                  className={`w-full text-left px-4 py-3 font-mono text-xs uppercase tracking-[0.2em] ${active === id ? "text-white" : "text-[var(--color-muted-silver)]"}`}
                >
                  {label}
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

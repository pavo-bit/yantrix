"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/store/useUIStore";

export function CommandPalette() {
  const router = useRouter();
  const { isCommandPaletteOpen, setCommandPalette } = useUIStore();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard listener for CTRL+K
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandPalette(!isCommandPaletteOpen);
      }
      if (e.key === "Escape" && isCommandPaletteOpen) {
        setCommandPalette(false);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [isCommandPaletteOpen, setCommandPalette]);

  // Focus input when opened
  useEffect(() => {
    if (isCommandPaletteOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery("");
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  // Mock static search results for MVP architecture
  const searchResults = [
    { label: "New Project", group: "Actions", href: "/ops/projects/new" },
    { label: "Selected Works CMS", group: "Pages", href: "/cms/works" },
    { label: "Quantum Odyssey", group: "Projects", href: "/ops/projects/quantum-odyssey" },
    { label: "System Settings", group: "System", href: "/system/settings" },
  ].filter(item => item.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-32">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#050505]/80 backdrop-blur-sm"
        onClick={() => setCommandPalette(false)}
      />

      {/* Palette */}
      <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-white/10 shadow-2xl rounded-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Search Input */}
        <div className="flex items-center px-4 py-4 border-b border-white/10">
          <svg className="w-5 h-5 text-white/40 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent text-white font-mono text-lg focus:outline-none placeholder:text-white/20"
            placeholder="Type a command or search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd className="font-mono text-[10px] text-white/40 border border-white/10 rounded px-1.5 py-0.5 ml-2">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {searchResults.length === 0 ? (
            <div className="p-8 text-center text-white/30 font-mono text-sm tracking-widest uppercase">
              No results found
            </div>
          ) : (
            <div className="space-y-1">
              {searchResults.map((item, index) => (
                <button
                  key={index}
                  className="w-full flex items-center justify-between p-3 rounded-sm hover:bg-white/5 transition-colors group text-left"
                  onClick={() => {
                    setCommandPalette(false);
                    router.push(item.href);
                  }}
                >
                  <span className="font-mono text-sm tracking-wide text-white/80 group-hover:text-white">{item.label}</span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-white/30">{item.group}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-white/10 bg-[#050505] flex items-center gap-4">
          <div className="flex items-center gap-2 font-mono text-[10px] text-white/40 uppercase tracking-widest">
            <span>Navigate</span>
            <kbd className="border border-white/10 rounded px-1">↑↓</kbd>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px] text-white/40 uppercase tracking-widest">
            <span>Select</span>
            <kbd className="border border-white/10 rounded px-1">ENTER</kbd>
          </div>
        </div>

      </div>
    </div>
  );
}

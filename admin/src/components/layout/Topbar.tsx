"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";
import { useUIStore } from "@/store/useUIStore";

export function Topbar() {
  const router = useRouter();
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const offset = -now.getTimezoneOffset();
      const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, "0");
      const zone = `UTC${offset < 0 ? "-" : "+"}${pad(offset / 60)}:${pad(offset % 60)}`;
      setTime(`${now.toLocaleTimeString("en-US", { hour12: false })} ${zone}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch(`${API_URL}/api/v1/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      router.push("/login");
    }
  };

  const { setCommandPalette } = useUIStore();

  return (
    <header className="h-16 border-b border-white/5 bg-[#050505]/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 sticky top-0 z-10">
      
      {/* Left: Global Search Hint */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setCommandPalette(true)}
          className="flex items-center gap-3 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-sm transition-colors text-white/50 group"
        >
          <svg className="w-4 h-4 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="font-mono text-xs tracking-wider">Search Workspace...</span>
          <div className="flex items-center gap-1 ml-4 opacity-50">
            <kbd className="font-mono text-[10px] border border-white/20 rounded px-1.5 py-0.5">CTRL</kbd>
            <kbd className="font-mono text-[10px] border border-white/20 rounded px-1.5 py-0.5">K</kbd>
          </div>
        </button>
      </div>

      {/* Right: Quick Actions & Status */}
      <div className="flex items-center gap-8">
        
        {/* Telemetry Clock */}
        <div className="font-mono text-[10px] tracking-widest text-white/40 hidden md:block">
          {time}
        </div>

        {/* System Health */}
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-electric-cyan)] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--color-electric-cyan)]"></span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-electric-cyan)]">API Operational</span>
        </div>

        <div className="w-px h-4 bg-white/10" />

        {/* User Dropdown / Sign out (Simplified for MVP) */}
        <button 
          onClick={handleSignOut}
          className="font-mono text-[10px] uppercase tracking-widest text-white/60 hover:text-white transition-colors flex items-center gap-2"
        >
          <div className="w-6 h-6 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-xs">
            A
          </div>
          <span>Sign out</span>
        </button>
      </div>

    </header>
  );
}

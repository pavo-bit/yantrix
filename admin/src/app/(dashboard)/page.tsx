"use client";

import { useEffect, useState } from "react";
import { EditorialHeader } from "@/components/ui/EditorialHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";

export default function DashboardOverview() {
  const [stats, setStats] = useState({ inquiries: 0, projects: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("admin_token");
        const [inqRes, projRes] = await Promise.all([
          fetch("http://localhost:4000/api/v1/inquiries", { headers: { Authorization: `Bearer ${token}` } }),
          fetch("http://localhost:4000/api/v1/projects")
        ]);
        const inqData = await inqRes.json();
        const projData = await projRes.json();
        setStats({
          inquiries: Array.isArray(inqData) ? inqData.length : 0,
          projects: Array.isArray(projData) ? projData.length : 0,
        });
      } catch (err) {
        console.error("Failed to load stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="text-white/50 font-mono text-sm tracking-widest uppercase">Initializing Telemetry...</div>;

  return (
    <div className="space-y-12">
      <EditorialHeader 
        title="Operations Center" 
        subtitle="Real-time studio metrics and system health" 
      />

      {/* Telemetry Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <GlassPanel className="p-6">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50 mb-4">Total Inquiries</h3>
          <p className="font-serif text-5xl font-light text-white">{stats.inquiries}</p>
        </GlassPanel>
        
        <GlassPanel className="p-6">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50 mb-4">Active Projects</h3>
          <p className="font-serif text-5xl font-light text-white">{stats.projects}</p>
        </GlassPanel>

        <GlassPanel className="p-6 flex flex-col justify-between">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">API Health</h3>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-[var(--color-electric-cyan)] animate-pulse" />
            <span className="font-mono text-sm tracking-widest text-[var(--color-electric-cyan)]">OPTIMAL</span>
          </div>
        </GlassPanel>

        <GlassPanel className="p-6 flex flex-col justify-between">
          <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">Next.js Edge</h3>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-[var(--color-muted-silver)]" />
            <span className="font-mono text-sm tracking-widest text-white/80">CACHED</span>
          </div>
        </GlassPanel>
      </div>

      {/* Main Panels Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Project Pipeline (Takes up 2/3) */}
        <GlassPanel className="col-span-1 lg:col-span-2 p-8">
          <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
            <h3 className="font-serif text-xl tracking-wide font-light">Project Pipeline</h3>
            <button className="font-mono text-[10px] uppercase tracking-widest text-white/40 hover:text-white transition-colors">View All</button>
          </div>
          
          <div className="space-y-6">
            <div className="flex items-center gap-6 group">
              <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-sm shrink-0 flex items-center justify-center font-mono text-xs text-white/30 group-hover:bg-white/10 transition-colors">3D</div>
              <div className="flex-1">
                <h4 className="font-serif text-lg tracking-wide text-white">Quantum Odyssey</h4>
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 mt-1">CERN • Phase 2</p>
              </div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-electric-cyan)] border border-[var(--color-electric-cyan)]/30 bg-[var(--color-electric-cyan)]/10 px-2 py-1 rounded-sm">
                In Progress
              </div>
            </div>
            
            <div className="flex items-center gap-6 group">
              <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-sm shrink-0 flex items-center justify-center font-mono text-xs text-white/30 group-hover:bg-white/10 transition-colors">E-COM</div>
              <div className="flex-1">
                <h4 className="font-serif text-lg tracking-wide text-white">Aether Apparel</h4>
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 mt-1">Aether • QA Phase</p>
              </div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-white/60 border border-white/20 bg-white/5 px-2 py-1 rounded-sm">
                Review
              </div>
            </div>
          </div>
        </GlassPanel>

        {/* Activity Log (Takes up 1/3) */}
        <GlassPanel className="col-span-1 p-8">
          <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
            <h3 className="font-serif text-xl tracking-wide font-light">System Log</h3>
          </div>
          
          <div className="space-y-6 relative before:absolute before:inset-y-0 before:left-[3px] before:w-px before:bg-white/10">
            <div className="relative pl-6">
              <div className="absolute left-0 top-1.5 w-1.5 h-1.5 rounded-full bg-[var(--color-electric-cyan)] ring-4 ring-[#050505]" />
              <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 mb-1">10 mins ago</p>
              <p className="text-sm font-light text-white/80">Admin logged into the OS.</p>
            </div>
            <div className="relative pl-6">
              <div className="absolute left-0 top-1.5 w-1.5 h-1.5 rounded-full bg-white/20 ring-4 ring-[#050505]" />
              <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 mb-1">1 hr ago</p>
              <p className="text-sm font-light text-white/80">Database seed script executed.</p>
            </div>
            <div className="relative pl-6">
              <div className="absolute left-0 top-1.5 w-1.5 h-1.5 rounded-full bg-white/20 ring-4 ring-[#050505]" />
              <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 mb-1">2 hrs ago</p>
              <p className="text-sm font-light text-white/80">System boot sequence initiated.</p>
            </div>
          </div>
        </GlassPanel>
      </div>

    </div>
  );
}

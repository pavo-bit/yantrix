"use client";

import { ReactNode } from "react";

interface SplitPaneLayoutProps {
  editor: ReactNode;
  previewUrl: string;
}

export function SplitPaneLayout({ editor, previewUrl }: SplitPaneLayoutProps) {
  return (
    <div className="flex h-[calc(100vh-8rem)] -mt-4 border border-white/10 rounded-lg overflow-hidden bg-[#050505]">
      
      {/* Editor Pane (40%) */}
      <div className="w-[40%] min-w-[320px] max-w-[600px] border-r border-white/10 flex flex-col relative bg-[#0a0a0a]">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 pb-24">
          {editor}
        </div>
      </div>

      {/* Preview Pane (60%) */}
      <div className="flex-1 relative bg-black hidden lg:block">
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-black/50 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-electric-cyan)] animate-pulse" />
          <span className="font-mono text-[9px] uppercase tracking-widest text-white/60">Live Preview</span>
        </div>
        <iframe 
          src={previewUrl} 
          className="w-full h-full border-none"
          title="Live Preview"
        />
      </div>

    </div>
  );
}

"use client";

import { ReactNode } from "react";

type SplitPaneLayoutProps =
  | {
      editor: ReactNode;
      previewUrl: string;
      listSlot?: never;
      inspectorSlot?: never;
    }
  | {
      listSlot: ReactNode;
      inspectorSlot: ReactNode;
      editor?: never;
      previewUrl?: never;
    };

export function SplitPaneLayout(props: SplitPaneLayoutProps) {
  if ("listSlot" in props && props.listSlot !== undefined) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 border border-white/10 rounded-lg overflow-hidden bg-[#050505] min-h-[600px]">
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0a0a0a] p-6 overflow-y-auto custom-scrollbar">
          {props.listSlot}
        </div>
        <div className="lg:col-span-8 bg-[#050505] p-6 overflow-y-auto custom-scrollbar">
          {props.inspectorSlot}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] -mt-4 border border-white/10 rounded-lg overflow-hidden bg-[#050505]">
      {/* Editor Pane (40%) */}
      <div className="w-[40%] min-w-[320px] max-w-[600px] border-r border-white/10 flex flex-col relative bg-[#0a0a0a]">
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 pb-24">
          {props.editor}
        </div>
      </div>

      {/* Preview Pane (60%) */}
      <div className="flex-1 relative bg-black hidden lg:block">
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-black/50 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-electric-cyan)] animate-pulse" />
          <span className="font-mono text-[9px] uppercase tracking-widest text-white/60">
            Live Preview
          </span>
        </div>
        <iframe
          src={props.previewUrl}
          className="w-full h-full border-none"
          title="Live Preview"
        />
      </div>
    </div>
  );
}

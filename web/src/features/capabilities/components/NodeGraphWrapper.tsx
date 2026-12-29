"use client";

import dynamic from "next/dynamic";
import type { Node, Edge } from "./NodeGraph";

const NodeGraphClientNoSSR = dynamic(
  () => import("./NodeGraph").then((mod) => mod.NodeGraphClient),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[460px] sm:h-[520px] border border-[#C5CBD3]/15 bg-[#0F1014] flex items-center justify-center text-sm text-[#A9AFB9]">
        Loading interactive topology...
      </div>
    ),
  }
);

interface NodeGraphWrapperProps {
  nodes: Node[];
  edges: Edge[];
  error?: string | null;
}

export function NodeGraphWrapper({
  nodes,
  edges,
  error = null,
}: NodeGraphWrapperProps) {
  return <NodeGraphClientNoSSR nodes={nodes} edges={edges} error={error} />;
}

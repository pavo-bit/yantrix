"use client";

import dynamic from "next/dynamic";
import type { Node, Edge } from "./NodeGraph";

const NodeGraphClientNoSSR = dynamic(
  () => import("./NodeGraph").then(mod => mod.NodeGraphClient),
  { ssr: false, loading: () => <div className="absolute inset-0 bg-transparent" /> }
);

interface NodeGraphWrapperProps {
  nodes: Node[];
  edges: Edge[];
}

export function NodeGraphWrapper({ nodes, edges }: NodeGraphWrapperProps) {
  return <NodeGraphClientNoSSR nodes={nodes} edges={edges} />;
}

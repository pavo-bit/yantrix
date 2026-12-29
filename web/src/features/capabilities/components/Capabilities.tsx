import type { Node, Edge } from "./NodeGraph";
import { NodeGraphWrapper } from "./NodeGraphWrapper";
import { API_BASE_URL } from "@/lib/api";

export const dynamic = 'force-dynamic';

export async function Capabilities() {
  let nodes: Node[] = [];
  let edges: Edge[] = [];

  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/capabilities`, {
      cache: 'no-store'
    });
    
    if (res.ok) {
      const data = await res.json();
      nodes = data.nodes || [];
      edges = data.edges || [];
    } else {
      console.error("Failed to fetch capabilities:", res.statusText);
    }
  } catch (err) {
    console.error("API Fetch Error:", err);
  }

  return (
    <section id="capabilities" className="relative w-full h-screen bg-[var(--color-deep-void)] overflow-hidden">
      
      {/* Editorial Title */}
      <div className="absolute top-12 right-12 z-20 text-right">
        <h2 className="font-editorial text-5xl md:text-7xl font-light text-[var(--color-electric-platinum)]">
          CORE <span className="italic">CAPABILITIES</span>
        </h2>
        <div className="font-mono text-sm uppercase tracking-widest mt-2 text-[var(--color-muted-silver)]">
          Interactive Node Topology
        </div>
      </div>

      {/* 3D WebGL Graph */}
      <div className="absolute inset-0 z-10">
        <NodeGraphWrapper nodes={nodes} edges={edges} />
      </div>
      
    </section>
  );
}

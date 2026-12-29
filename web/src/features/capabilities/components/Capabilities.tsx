import { SectionHeading } from "@/components/ui/SectionHeading";
import { getBackendApiUrl } from "@/lib/env";
import type { Edge, Node } from "./NodeGraph";
import { NodeGraphWrapper } from "./NodeGraphWrapper";

export const dynamic = "force-dynamic";

export async function Capabilities() {
  let nodes: Node[] = [];
  let edges: Edge[] = [];
  let error: string | null = null;

  try {
    const res = await fetch(`${getBackendApiUrl()}/api/v1/capabilities`, {
      cache: "no-store",
    });

    if (res.ok) {
      const data = await res.json();
      nodes = Array.isArray(data.nodes) ? data.nodes : [];
      edges = Array.isArray(data.edges) ? data.edges : [];
    } else {
      error = `Unable to load capabilities (${res.status}).`;
    }
  } catch {
    error = "Capabilities service is currently unreachable.";
  }

  return (
    <section
      id="capabilities"
      className="max-w-6xl mx-auto px-6 sm:px-8 py-20 lg:py-32 border-b border-[#C5CBD3]/15"
    >
      <div className="space-y-12">
        <SectionHeading
          eyebrow="Architecture"
          title="Systems & technical capabilities."
          description="Explore how our frontend, ERP, API and database layers connect in production."
        />

        <NodeGraphWrapper nodes={nodes} edges={edges} error={error} />
      </div>
    </section>
  );
}

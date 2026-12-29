"use client";

import { apiFetch, SITE_URL } from "@/lib/api";
import { useCallback, useEffect, useState } from "react";
import { EditorialHeader } from "@/components/ui/EditorialHeader";
import { SplitPaneLayout } from "@/components/layout/SplitPaneLayout";

type CapabilityNode = {
  id: string;
  label: string;
  domain: string;
  color?: string | null;
  size: number;
};

export default function CapabilitiesCMS() {
  const [nodes, setNodes] = useState<CapabilityNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState<CapabilityNode | null>(null);

  // Form states
  const [label, setLabel] = useState("");
  const [domain, setDomain] = useState("");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");

  const fetchCapabilities = useCallback(async () => {
    try {
      const res = await apiFetch("/api/v1/capabilities");
      const data = await res.json();
      setNodes(data.nodes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch("/api/v1/capabilities")
      .then((res) => res.json())
      .then((data) => {
        if (active) setNodes(data.nodes || []);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectNode = (node: CapabilityNode) => {
    setSelectedNode(node);
    setLabel(node.label);
    setDomain(node.domain);
    setColor(node.color || "#ffffff");
    setSize(node.size.toString());
  };

  const handleSave = async () => {
    if (!selectedNode) return;
    try {
      const res = await apiFetch(`/api/v1/capabilities/nodes/${selectedNode.id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ label, domain, color, size })
      });
      if (res.ok) {
        fetchCapabilities();
        alert("Node updated successfully!");
      } else {
        alert("Failed to update.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const editor = (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl tracking-wide text-white">Capabilities Graph Nodes</h2>
        <button className="font-mono text-[10px] uppercase tracking-widest bg-white text-black px-3 py-1.5 rounded-sm hover:bg-white/80 transition-colors">
          + New Node
        </button>
      </div>

      {loading ? (
        <div className="font-mono text-[10px] uppercase tracking-widest text-white/50">Loading capabilities...</div>
      ) : (
        <div className="space-y-2">
          {nodes.map((node) => (
            <button
              key={node.id}
              onClick={() => handleSelectNode(node)}
              className={`w-full flex items-center justify-between p-4 border rounded-sm transition-all text-left ${
                selectedNode?.id === node.id 
                  ? "bg-white/10 border-white/20" 
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              <div>
                <h3 className="font-serif text-lg tracking-wide text-white">{node.label}</h3>
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 mt-1">
                  Domain: {node.domain}
                </p>
              </div>
              <div 
                className="w-4 h-4 rounded-full border border-white/20" 
                style={{ backgroundColor: node.color || "#ffffff" }}
              />
            </button>
          ))}
        </div>
      )}

      {selectedNode && (
        <div className="pt-8 border-t border-white/10 mt-8 space-y-6">
          <h2 className="font-serif text-xl tracking-wide text-white">Editing: {selectedNode.label}</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-white/40 mb-2">Label</label>
              <input 
                type="text" 
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-sm px-3 py-2 text-white font-serif focus:outline-none focus:border-white/30"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-white/40 mb-2">Domain</label>
                <input 
                  type="text" 
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full bg-black border border-white/10 rounded-sm px-3 py-2 text-white/80 font-mono text-sm focus:outline-none focus:border-white/30"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-white/40 mb-2">Size Scale (1-5)</label>
                <input 
                  type="number" 
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full bg-black border border-white/10 rounded-sm px-3 py-2 text-white/80 font-mono text-sm focus:outline-none focus:border-white/30"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-white/40 mb-2">Color (Hex)</label>
              <div className="flex gap-4 items-center">
                <input 
                  type="text" 
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="flex-1 bg-black border border-white/10 rounded-sm px-3 py-2 text-white/80 font-mono text-sm focus:outline-none focus:border-white/30"
                />
                <div className="w-10 h-10 rounded-sm border border-white/20" style={{ backgroundColor: color }} />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <button className="font-mono text-[10px] uppercase tracking-widest text-white/60 hover:text-white px-4 py-2 transition-colors">
                Delete
              </button>
              <button 
                onClick={handleSave}
                className="font-mono text-[10px] uppercase tracking-widest bg-[var(--color-electric-cyan)] text-black px-6 py-2 rounded-sm hover:bg-opacity-90 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const previewUrl = SITE_URL; // Capabilities section is on main page

  return (
    <div className="space-y-8">
      <EditorialHeader 
        title="Capabilities" 
        subtitle="Manage the 3D node graph data" 
      />
      <SplitPaneLayout 
        editor={editor}
        previewUrl={previewUrl}
      />
    </div>
  );
}

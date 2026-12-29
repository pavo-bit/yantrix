"use client";

import { useCallback, useEffect, useState } from "react";
import { EditorialHeader } from "@/components/ui/EditorialHeader";
import { SplitPaneLayout } from "@/components/layout/SplitPaneLayout";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { apiFetch } from "@/lib/api";

interface CapabilityNode {
  id: string;
  label: string;
  domain: string;
  description: string | null;
  color: string | null;
  size: number;
}

interface CapabilityEdge {
  id: string;
  sourceId: string;
  targetId: string;
  weight: number;
}

interface Feedback {
  type: "success" | "error";
  message: string;
}

export default function CapabilitiesCMS() {
  const [nodes, setNodes] = useState<CapabilityNode[]>([]);
  const [edges, setEdges] = useState<CapabilityEdge[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isCreatingNode, setIsCreatingNode] = useState(false);

  // Node form
  const [label, setLabel] = useState("");
  const [domain, setDomain] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#C5CBD3");
  const [size, setSize] = useState<number>(3);

  // Edge creation form
  const [sourceId, setSourceId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [weight, setWeight] = useState<number>(1);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<
    { kind: "node"; id: string; name: string } | { kind: "edge"; id: string; name: string } | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const selectNode = useCallback((node: CapabilityNode) => {
    setIsCreatingNode(false);
    setSelectedNodeId(node.id);
    setLabel(node.label);
    setDomain(node.domain);
    setDescription(node.description || "");
    setColor(node.color || "#C5CBD3");
    setSize(node.size);
  }, []);

  const startNewNode = () => {
    setIsCreatingNode(true);
    setSelectedNodeId(null);
    setLabel("");
    setDomain("");
    setDescription("");
    setColor("#C5CBD3");
    setSize(3);
    setFeedback(null);
  };

  const fetchCapabilities = useCallback(
    async (focusNodeId?: string) => {
      try {
        const res = await apiFetch("/api/v1/capabilities");
        if (!res.ok) {
          throw new Error(`Failed to load capabilities (${res.status})`);
        }
        const data = await res.json();
        const loadedNodes: CapabilityNode[] = data.nodes || [];
        const loadedEdges: CapabilityEdge[] = data.edges || [];
        setNodes(loadedNodes);
        setEdges(loadedEdges);

        const targetId = focusNodeId ?? selectedNodeId;
        if (targetId) {
          const match = loadedNodes.find((n) => n.id === targetId);
          if (match) selectNode(match);
        }
      } catch (err) {
        setFeedback({
          type: "error",
          message:
            err instanceof Error ? err.message : "Failed to load capabilities",
        });
      } finally {
        setLoading(false);
      }
    },
    [selectNode, selectedNodeId]
  );

  useEffect(() => {
    let active = true;
    apiFetch("/api/v1/capabilities")
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed to load capabilities (${res.status})`);
        return res.json() as Promise<{
          nodes?: CapabilityNode[];
          edges?: CapabilityEdge[];
        }>;
      })
      .then((data) => {
        if (!active) return;
        setNodes(data.nodes || []);
        setEdges(data.edges || []);
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: "error",
            message: err instanceof Error ? err.message : "Failed to load capabilities",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveNode = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const endpoint = isCreatingNode
        ? "/api/v1/capabilities/nodes"
        : `/api/v1/capabilities/nodes/${selectedNodeId}`;
      const method = isCreatingNode ? "POST" : "PUT";

      const res = await apiFetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          domain,
          description: description.trim() || null,
          color,
          size: Number(size),
        }),
      });
      const body = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: body.error || "Failed to save node",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: isCreatingNode ? "Node created." : "Node updated.",
      });
      await fetchCapabilities(body.id);
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateEdge = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!sourceId || !targetId || sourceId === targetId) {
      setFeedback({
        type: "error",
        message: "Select two distinct nodes to create an edge.",
      });
      return;
    }

    try {
      const res = await apiFetch("/api/v1/capabilities/edges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId, targetId, weight: Number(weight) }),
      });
      const body = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: body.error || "Failed to create edge",
        });
        return;
      }
      setSourceId("");
      setTargetId("");
      setWeight(1);
      setFeedback({ type: "success", message: "Edge created." });
      await fetchCapabilities();
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    }
  };

  const handleUpdateEdgeWeight = async (edge: CapabilityEdge, nextWeight: number) => {
    setFeedback(null);
    const res = await apiFetch(`/api/v1/capabilities/edges/${edge.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceId: edge.sourceId,
        targetId: edge.targetId,
        weight: nextWeight,
      }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setFeedback({
        type: "error",
        message: body.error || "Failed to update edge",
      });
      return;
    }
    setFeedback({ type: "success", message: "Edge updated." });
    await fetchCapabilities();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);

    try {
      const endpoint =
        deleteTarget.kind === "node"
          ? `/api/v1/capabilities/nodes/${deleteTarget.id}`
          : `/api/v1/capabilities/edges/${deleteTarget.id}`;

      const res = await apiFetch(endpoint, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setFeedback({
          type: "error",
          message: body.error || "Delete failed",
        });
        return;
      }

      if (deleteTarget.kind === "node" && selectedNodeId === deleteTarget.id) {
        setSelectedNodeId(null);
        setIsCreatingNode(false);
      }
      setDeleteTarget(null);
      setFeedback({
        type: "success",
        message: `${deleteTarget.kind === "node" ? "Node" : "Edge"} deleted.`,
      });
      await fetchCapabilities();
    } catch {
      setFeedback({ type: "error", message: "Network error." });
    } finally {
      setDeleting(false);
    }
  };

  const nodeLabelById = new Map(nodes.map((n) => [n.id, n.label]));

  const ListView = (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <span className="font-mono text-xs uppercase tracking-widest text-white/50">
          Nodes ({nodes.length})
        </span>
        <button
          type="button"
          onClick={startNewNode}
          className="px-3 py-1.5 bg-white text-black font-mono text-[11px] uppercase tracking-widest hover:bg-white/90 cursor-pointer"
        >
          + New Node
        </button>
      </div>

      {loading ? (
        <div className="text-white/40 font-mono text-xs">Loading nodes...</div>
      ) : (
        <div className="space-y-2">
          {nodes.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => {
                setFeedback(null);
                selectNode(node);
              }}
              className={`w-full text-left p-4 border transition-all flex items-center justify-between cursor-pointer ${
                selectedNodeId === node.id && !isCreatingNode
                  ? "bg-white/10 border-white/30"
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              <div>
                <h4 className="font-serif text-lg text-white">{node.label}</h4>
                <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">
                  {node.domain}
                </span>
              </div>
              <div
                className="w-3 h-3 rounded-full border border-white/20"
                style={{ backgroundColor: node.color || "#C5CBD3" }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const InspectorView = (
    <div className="space-y-10">
      {!isCreatingNode && !selectedNodeId ? (
        <div className="py-12 text-center text-white/40 font-mono text-xs uppercase tracking-widest">
          Select a node to edit or click &ldquo;+ New Node&rdquo;
        </div>
      ) : (
        <form onSubmit={handleSaveNode} className="space-y-6">
          <div className="flex flex-wrap justify-between items-center gap-4 border-b border-white/10 pb-4">
            <h3 className="font-serif text-2xl text-white">
              {isCreatingNode ? "New Capability Node" : `Edit Node: ${label}`}
            </h3>
            <div className="flex items-center gap-3">
              {!isCreatingNode && selectedNodeId && (
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({
                      kind: "node",
                      id: selectedNodeId,
                      name: label,
                    })
                  }
                  className="px-4 py-2 border border-red-500/40 text-red-400 font-mono text-xs uppercase tracking-widest hover:bg-red-500/10 cursor-pointer"
                >
                  Delete Node
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-white text-black font-mono text-xs uppercase tracking-widest hover:bg-white/90 disabled:opacity-50 cursor-pointer"
              >
                {saving
                  ? "Saving..."
                  : isCreatingNode
                    ? "Create Node"
                    : "Save Node"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
                Label *
              </label>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
                Domain *
              </label>
              <input
                type="text"
                required
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
                Color (Hex)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-10 h-10 bg-transparent border-0 cursor-pointer"
                />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
                Size (1–10)
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white/5 border border-white/10 p-3 text-white font-mono text-sm"
            />
          </div>
        </form>
      )}

      {/* Edge Management */}
      <div className="space-y-4 border-t border-white/10 pt-6">
        <h3 className="font-serif text-2xl text-white">
          Graph Edges ({edges.length})
        </h3>

        <form onSubmit={handleCreateEdge} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            aria-label="Source Node"
            value={sourceId}
            onChange={(e) => setSourceId(e.target.value)}
            className="bg-[#0a0a0a] border border-white/15 px-3 py-2 text-white font-mono text-xs"
          >
            <option value="">Source node...</option>
            {nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Target Node"
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="bg-[#0a0a0a] border border-white/15 px-3 py-2 text-white font-mono text-xs"
          >
            <option value="">Target node...</option>
            {nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>

          <input
            type="number"
            aria-label="Edge Weight"
            min={1}
            max={10}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="bg-white/5 border border-white/15 px-3 py-2 text-white font-mono text-xs"
          />

          <button
            type="submit"
            className="px-4 py-2 bg-white text-black font-mono text-xs uppercase tracking-widest hover:bg-white/90 cursor-pointer"
          >
            + Add Edge
          </button>
        </form>

        <div className="space-y-2">
          {edges.map((edge) => {
            const sourceName = nodeLabelById.get(edge.sourceId) || edge.sourceId;
            const targetName = nodeLabelById.get(edge.targetId) || edge.targetId;
            return (
              <div
                key={edge.id}
                className="flex flex-wrap items-center justify-between gap-3 bg-white/5 border border-white/10 px-4 py-2.5 font-mono text-xs"
              >
                <span className="text-white">
                  {sourceName} <span className="text-white/40">→</span> {targetName}
                </span>
                <div className="flex items-center gap-3">
                  <label className="text-white/50 flex items-center gap-1.5">
                    Weight:
                    <input
                      type="number"
                      min={1}
                      max={10}
                      defaultValue={edge.weight}
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (val !== edge.weight && val >= 1 && val <= 10) {
                          handleUpdateEdgeWeight(edge, val);
                        }
                      }}
                      className="w-14 bg-black/40 border border-white/15 px-2 py-1 text-white text-xs"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        kind: "edge",
                        id: edge.id,
                        name: `${sourceName} → ${targetName}`,
                      })
                    }
                    className="text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <EditorialHeader
        title="Capabilities Graph CMS"
        subtitle="Manage capability nodes, domain connections and graph integrity"
      />

      {feedback && (
        <div
          role="alert"
          className={`p-3 border font-mono text-xs ${
            feedback.type === "error"
              ? "border-red-500/40 bg-red-500/10 text-red-300"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <SplitPaneLayout listSlot={ListView} inspectorSlot={InspectorView} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.kind === "node" ? "node" : "edge"}?`}
        description={`This will permanently remove "${deleteTarget?.name || ""}".`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

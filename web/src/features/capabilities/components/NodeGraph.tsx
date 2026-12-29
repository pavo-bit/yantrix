"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Instance, Instances, OrbitControls, Segment, Segments } from "@react-three/drei";
import * as THREE from "three";
import {
  computeSphericalPositions,
  getConnectedNodeIds,
  validateGraph,
  type GraphEdge,
  type GraphNode,
} from "../utils/layout";
import {
  useDocumentVisible,
  usePrefersReducedMotion,
  useWebGLSupported,
} from "@/three/utils/webgl";

export type Node = GraphNode;
export type Edge = GraphEdge;

interface NodeGraphProps {
  nodes: Node[];
  edges: Edge[];
  error?: string | null;
  loading?: boolean;
}

interface GraphSceneProps {
  nodes: Node[];
  edges: Edge[];
  activeId: string | null;
  connectedIds: Set<string>;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

function GraphScene({
  nodes,
  edges,
  activeId,
  connectedIds,
  reducedMotion,
  onSelect,
  onHover,
}: GraphSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const positions = useMemo(() => computeSphericalPositions(nodes), [nodes]);

  useFrame((_state, delta) => {
    if (groupRef.current && !reducedMotion && !activeId) {
      groupRef.current.rotation.y += delta * 0.12;
      groupRef.current.rotation.x += delta * 0.04;
    }
  });

  if (nodes.length === 0) return null;

  const normalEdges = activeId
    ? edges.filter(
        (e) => e.sourceId !== activeId && e.targetId !== activeId
      )
    : edges;

  const highlightedEdges = activeId
    ? edges.filter(
        (e) => e.sourceId === activeId || e.targetId === activeId
      )
    : [];

  return (
    <group ref={groupRef}>
      {normalEdges.length > 0 && (
        <Segments
          lineWidth={0.75}
          color={0xc5cbd3}
          transparent
          opacity={activeId ? 0.08 : 0.25}
        >
          {normalEdges.map((edge) => {
            const s = positions[edge.sourceId];
            const t = positions[edge.targetId];
            if (!s || !t) return null;
            return (
              <Segment
                key={edge.id}
                start={[s.x, s.y, s.z]}
                end={[t.x, t.y, t.z]}
              />
            );
          })}
        </Segments>
      )}

      {highlightedEdges.length > 0 && (
        <Segments lineWidth={1.6} color={0xf4f6f9} transparent opacity={0.85}>
          {highlightedEdges.map((edge) => {
            const s = positions[edge.sourceId];
            const t = positions[edge.targetId];
            if (!s || !t) return null;
            return (
              <Segment
                key={`hi-${edge.id}`}
                start={[s.x, s.y, s.z]}
                end={[t.x, t.y, t.z]}
              />
            );
          })}
        </Segments>
      )}

      <Instances limit={Math.max(1, nodes.length)}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial roughness={0.25} metalness={0.75} />
        {nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;
          const isConnected = !activeId || connectedIds.has(node.id);
          return (
            <Instance
              key={node.id}
              position={[pos.x, pos.y, pos.z]}
              scale={node.size * (activeId === node.id ? 0.24 : 0.18)}
              color={new THREE.Color(isConnected ? node.color : "#3b3f47")}
            />
          );
        })}
      </Instances>

      {nodes.map((node) => {
        const pos = positions[node.id];
        if (!pos) return null;
        const isSelected = activeId === node.id;
        const isConnected = !activeId || connectedIds.has(node.id);
        return (
          <group key={`html-${node.id}`} position={[pos.x, pos.y, pos.z]}>
            <Html center distanceFactor={15}>
              <button
                type="button"
                onClick={() => onSelect(node.id)}
                onMouseEnter={() => onHover(node.id)}
                onMouseLeave={() => onHover(null)}
                className={`px-3 py-1.5 min-h-[32px] border text-xs whitespace-nowrap select-none transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#F4F6F9] text-[#0B0C10] border-[#F4F6F9] font-semibold scale-105"
                    : isConnected
                      ? "bg-[#0F1014]/90 text-[#EEF0F4] border-[#C5CBD3]/35 hover:border-[#C5CBD3]"
                      : "bg-[#07070A]/75 text-[#A9AFB9]/45 border-[#C5CBD3]/10"
                }`}
              >
                {node.label}
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export function NodeGraphClient({
  nodes,
  edges,
  error = null,
  loading = false,
}: NodeGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const webglSupported = useWebGLSupported();
  const docVisible = useDocumentVisible();
  const reducedMotion = usePrefersReducedMotion();

  const graph = useMemo(() => validateGraph(nodes, edges), [nodes, edges]);
  const activeId = hoveredId ?? selectedId;
  const connectedIds = useMemo(
    () => getConnectedNodeIds(activeId, graph.edges),
    [activeId, graph.edges]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "100px" }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cleanupRef.current?.();
    };
  }, []);

  const selectedNode = graph.nodes.find((n) => n.id === selectedId) || null;
  const connectedNodes = useMemo(() => {
    if (!selectedNode) return [];
    const ids = getConnectedNodeIds(selectedNode.id, graph.edges);
    ids.delete(selectedNode.id);
    return graph.nodes.filter((n) => ids.has(n.id));
  }, [selectedNode, graph.edges, graph.nodes]);

  const handleToggleSelect = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  if (loading) {
    return (
      <div
        data-testid="node-graph-loading"
        className="w-full h-full min-h-[420px] flex items-center justify-center border border-[#C5CBD3]/15 bg-[#0F1014] text-sm text-[#A9AFB9]"
      >
        Loading capability topology...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        data-testid="node-graph-error"
        className="w-full h-full min-h-[420px] flex items-center justify-center border border-[#C5CBD3]/20 bg-[#0F1014] p-8 text-center text-sm text-[#EEF0F4]"
      >
        {error}
      </div>
    );
  }

  if (graph.nodes.length === 0) {
    return (
      <div
        data-testid="node-graph-empty"
        className="w-full h-full min-h-[420px] flex items-center justify-center border border-[#C5CBD3]/15 bg-[#0F1014] p-8 text-center text-sm text-[#A9AFB9]"
      >
        No capabilities published yet. Add capability nodes in the Admin CMS to
        populate this graph.
      </div>
    );
  }

  const canRenderWebGL = webglSupported && !contextLost;

  return (
    <div
      ref={containerRef}
      data-testid="node-graph"
      className="w-full flex flex-col gap-4"
    >
      <div className="relative w-full h-[460px] sm:h-[520px] border border-[#C5CBD3]/20 bg-[#0F1014] overflow-hidden touch-pan-y">
        {canRenderWebGL ? (
          <Canvas
            frameloop={isVisible && docVisible ? "always" : "demand"}
            camera={{ position: [0, 0, 14], fov: 45 }}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const onLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              const onRestored = () => setContextLost(false);
              canvas.addEventListener("webglcontextlost", onLost);
              canvas.addEventListener("webglcontextrestored", onRestored);
              cleanupRef.current = () => {
                canvas.removeEventListener("webglcontextlost", onLost);
                canvas.removeEventListener("webglcontextrestored", onRestored);
              };
            }}
          >
            <ambientLight intensity={0.65} />
            <pointLight position={[10, 10, 10]} intensity={1.2} color="#F4F6F9" />
            <GraphScene
              nodes={graph.nodes}
              edges={graph.edges}
              activeId={activeId}
              connectedIds={connectedIds}
              reducedMotion={reducedMotion}
              onSelect={handleToggleSelect}
              onHover={setHoveredId}
            />
            <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
          </Canvas>
        ) : (
          <div
            data-testid="node-graph-fallback"
            className="w-full h-full p-6 sm:p-8 overflow-y-auto flex flex-col justify-center gap-4"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#C5CBD3]">
              Capability Topology
            </p>
            <div className="flex flex-wrap gap-2">
              {graph.nodes.map((node) => {
                const isSelected = selectedId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleToggleSelect(node.id)}
                    className={`min-h-[44px] px-4 py-2 border text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#F4F6F9] text-[#0B0C10] border-[#F4F6F9] font-semibold"
                        : "bg-[#07070A] text-[#EEF0F4] border-[#C5CBD3]/25 hover:border-[#C5CBD3]"
                    }`}
                  >
                    {node.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute bottom-4 right-4 text-[11px] uppercase tracking-[0.18em] text-[#A9AFB9]">
          {canRenderWebGL ? "Drag to rotate · Click node to inspect" : "Select a capability"}
        </div>
      </div>

      {/* Accessible keyboard selector + selected node details */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#C5CBD3]/15 bg-[#0F1014] px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          {graph.nodes.map((node) => {
            const isSelected = selectedId === node.id;
            return (
              <button
                key={`chip-${node.id}`}
                type="button"
                onClick={() => handleToggleSelect(node.id)}
                className={`min-h-[36px] px-3 py-1 border text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#F4F6F9] text-[#0B0C10] border-[#F4F6F9] font-semibold"
                    : "bg-[#07070A] text-[#C5CBD3] border-[#C5CBD3]/20 hover:border-[#C5CBD3]/60"
                }`}
              >
                {node.label}
              </button>
            );
          })}
        </div>

        {selectedNode ? (
          <div className="text-xs sm:text-sm text-[#EEF0F4]">
            <span className="text-[#C5CBD3]">{selectedNode.domain}:</span>{" "}
            <strong>{selectedNode.label}</strong>
            {connectedNodes.length > 0 && (
              <span className="text-[#A9AFB9]">
                {" "}
                — connects with {connectedNodes.map((n) => n.label).join(", ")}
              </span>
            )}
          </div>
        ) : (
          <span className="text-xs text-[#A9AFB9]">
            Select any node to inspect its connections
          </span>
        )}
      </div>
    </div>
  );
}

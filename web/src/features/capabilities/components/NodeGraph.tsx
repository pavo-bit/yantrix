"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html, Instances, Instance, Segments, Segment } from "@react-three/drei";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import { springs } from "@/components/motion/springs";
import { StudioEnvironment } from "@/three/lighting/StudioEnvironment";
import { WebGLTracker } from "@/components/debug/WebGLTracker";

export type Node = {
  id: string;
  label: string;
  domain: string;
  color: string;
  size: number;
};

export type Edge = {
  id: string;
  sourceId: string;
  targetId: string;
  weight: number;
};

type NodeGraphProps = {
  nodes: Node[];
  edges: Edge[];
};

// Helper to pre-calculate positions in a spherical layout
const getSphericalPositions = (nodes: Node[]) => {
  const positions: Record<string, THREE.Vector3> = {};
  const phi = Math.PI * (3 - Math.sqrt(5)); // golden angle
  
  nodes.forEach((node, i) => {
    const y = 1 - (i / Math.max(1, nodes.length - 1)) * 2; // y goes from 1 to -1
    const radius = Math.sqrt(1 - y * y); // radius at y
    const theta = phi * i; // golden angle increment

    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    
    // Spread them out by multiplying by a scalar (e.g. 5)
    positions[node.id] = new THREE.Vector3(x * 5, y * 5, z * 5);
  });
  return positions;
};

function GraphScene({
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
  active,
}: NodeGraphProps & {
  active: boolean;
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const positions = useMemo(() => getSphericalPositions(nodes), [nodes]);

  const spin = useRef(0.12);
  const scale = useRef([0.6, 0]); // [value, velocity]
  // Shrink the sphere on portrait screens so it stays in frame
  const fit = useThree((st) => Math.max(0.45, Math.min(1, st.size.width / st.size.height)));

  // Rotation has inertia: it eases to a stop while a node is being inspected
  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const dt = Math.min(delta, 1 / 30);
    spin.current = THREE.MathUtils.damp(spin.current, selectedNodeId ? 0 : 0.12, 2.5, dt);
    group.rotation.y += spin.current * dt;
    group.rotation.x += spin.current * 0.5 * dt;

    const s = scale.current;
    s[1] += (50 * (fit * (active ? 1 : 0.6) - s[0]) - 9 * s[1]) * dt;
    s[0] += s[1] * dt;
    group.scale.setScalar(s[0]);
  });

  if (!nodes || nodes.length === 0) return null;

  return (
    <group ref={groupRef}>
      {/* Optimized Edges: 1 Draw Call */}
      <Segments lineWidth={0.5} color={0xaebbd4} transparent={true} opacity={0.22}>
        {edges.map((edge) => {
          const sourcePos = positions[edge.sourceId];
          const targetPos = positions[edge.targetId];
          if (!sourcePos || !targetPos) return null;
          return <Segment key={edge.id} start={sourcePos} end={targetPos} />;
        })}
      </Segments>

      {/* Optimized Nodes: 1 Draw Call */}
      <Instances limit={nodes.length}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial roughness={0.22} metalness={1} clearcoat={1} clearcoatRoughness={0.08} />
        {nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;
          return (
            <Instance 
              key={node.id} 
              position={pos} 
              scale={(node.size * 0.2) / Math.sqrt(fit)} 
              color={new THREE.Color(node.color || "#ffffff").lerp(new THREE.Color("#cfd6e3"), 0.75)} 
            />
          );
        })}
      </Instances>

      {/* HTML Overlays (Still requires multiple DOM nodes, but decoupled from WebGL geometries) */}
      {nodes.map((node) => {
        const pos = positions[node.id];
        if (!pos) return null;
        const isSelected = selectedNodeId === node.id;
        return (
          <group key={`html-${node.id}`} position={pos}>
            <Html center distanceFactor={15}>
              <button
                type="button"
                onClick={() => onSelectNode(node.id)}
                className={`px-3 py-1 backdrop-blur-md rounded-full border font-mono text-xs whitespace-nowrap select-none transition-transform hover:scale-110 cursor-pointer ${
                  isSelected
                    ? "bg-[var(--color-electric-cyan)]/20 border-[var(--color-electric-cyan)] text-white"
                    : "bg-black/60 border-white/10 text-white"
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

export function NodeGraphClient({ nodes, edges }: NodeGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  // This component is client only, so window is always available
  const [canDrag] = useState(() => window.matchMedia("(pointer: fine)").matches);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  );

  const connectedNodes = useMemo(() => {
    if (!selectedNodeId) return [];
    const connectedIds = new Set<string>();
    edges.forEach((e) => {
      if (e.sourceId === selectedNodeId) connectedIds.add(e.targetId);
      if (e.targetId === selectedNodeId) connectedIds.add(e.sourceId);
    });
    return nodes.filter((n) => connectedIds.has(n.id));
  }, [edges, nodes, selectedNodeId]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: "100px" }
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative cursor-crosshair">
      <Canvas frameloop={isVisible ? "always" : "demand"} camera={{ position: [0, 0, 15], fov: 45 }}>
        <WebGLTracker sceneName="NodeGraph" showPerf={false} />
        <ambientLight intensity={0.2} />
        <directionalLight position={[10, 10, 10]} intensity={1.2} />
        <StudioEnvironment />
        
        <GraphScene
          nodes={nodes}
          edges={edges}
          selectedNodeId={selectedNodeId}
          active={isVisible}
          onSelectNode={(id) =>
            setSelectedNodeId((prev) => (prev === id ? null : id))
          }
        />
        
        {/* Drag-to-rotate is mouse only: on touch screens it would trap page scrolling */}
        {canDrag && <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />}
      </Canvas>

      {/* Selected Node Inspector */}
      <AnimatePresence>
      {selectedNode && (
        <motion.div
          key="inspector"
          initial={{ opacity: 0, x: -40, filter: "blur(6px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, x: -24, filter: "blur(6px)" }}
          transition={springs.snappy}
          className="absolute bottom-12 left-12 z-20 max-w-xs bg-black/75 backdrop-blur-md border border-white/15 rounded-sm p-5 text-white">
          <div className="flex items-center justify-between gap-4 mb-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-electric-cyan)]">
              {selectedNode.domain}
            </span>
            <button
              type="button"
              onClick={() => setSelectedNodeId(null)}
              className="font-mono text-[10px] uppercase tracking-widest text-[var(--color-muted-silver)] hover:text-white cursor-pointer"
            >
              [ Clear ]
            </button>
          </div>
          <h3 className="font-editorial text-2xl font-light mb-3">{selectedNode.label}</h3>
          {connectedNodes.length > 0 && (
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--color-muted-silver)]/70 mb-2">
                Connected Capabilities
              </div>
              <div className="flex flex-wrap gap-1.5">
                {connectedNodes.map((cn) => (
                  <button
                    key={cn.id}
                    type="button"
                    onClick={() => setSelectedNodeId(cn.id)}
                    className="font-mono text-[10px] px-2 py-0.5 rounded-sm border border-white/15 hover:border-[var(--color-electric-cyan)] transition-colors cursor-pointer"
                  >
                    {cn.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
      </AnimatePresence>
      
      {/* HUD overlay */}
      <div className="absolute bottom-12 right-12 z-10 font-mono text-[10px] text-[var(--color-electric-platinum)] opacity-50 text-right uppercase tracking-widest">
        Interactive Domain Topology <br/>
        {canDrag ? "Drag to rotate · Click node to inspect" : "Tap a node to inspect"}
      </div>
    </div>
  );
}

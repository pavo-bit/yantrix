"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Line } from "@react-three/drei";
import * as THREE from "three";
import { WebGLTracker } from "@/components/debug/WebGLTracker";
// We'll calculate a simple layout here without physics for now to ensure stability,
// or we can use the data fetched from API to position them in a circle/sphere.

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
    const y = 1 - (i / (nodes.length - 1)) * 2; // y goes from 1 to -1
    const radius = Math.sqrt(1 - y * y); // radius at y
    const theta = phi * i; // golden angle increment

    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    
    // Spread them out by multiplying by a scalar (e.g. 5)
    positions[node.id] = new THREE.Vector3(x * 5, y * 5, z * 5);
  });
  return positions;
};

import { Instances, Instance, Segments, Segment } from "@react-three/drei";

function GraphScene({ nodes, edges }: NodeGraphProps) {
  const groupRef = useRef<THREE.Group>(null);
  const positions = useMemo(() => getSphericalPositions(nodes), [nodes]);

  // Slowly rotate the entire graph
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.002;
      groupRef.current.rotation.x += 0.001;
    }
  });

  if (!nodes || nodes.length === 0) return null;

  return (
    <group ref={groupRef}>
      {/* Optimized Edges: 1 Draw Call */}
      <Segments lineWidth={0.5} color={0xffffff} transparent={true} opacity={0.15}>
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
        <meshStandardMaterial roughness={0.2} metalness={0.8} />
        {nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;
          return (
            <Instance 
              key={node.id} 
              position={pos} 
              scale={node.size * 0.2} 
              color={new THREE.Color(node.color || "#ffffff")} 
            />
          );
        })}
      </Instances>

      {/* HTML Overlays (Still requires multiple DOM nodes, but decoupled from WebGL geometries) */}
      {nodes.map((node) => {
        const pos = positions[node.id];
        if (!pos) return null;
        return (
          <group key={`html-${node.id}`} position={pos}>
            <Html center distanceFactor={15}>
              <div className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-white font-mono text-xs whitespace-nowrap select-none transition-transform hover:scale-110 cursor-pointer">
                {node.label}
              </div>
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
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        
        <GraphScene nodes={nodes} edges={edges} />
        
        <OrbitControls 
          enableZoom={false} 
          enablePan={false}
          autoRotate={false}
        />
      </Canvas>
      
      {/* HUD overlay */}
      <div className="absolute bottom-12 right-12 z-10 font-mono text-[10px] text-[var(--color-electric-platinum)] opacity-50 text-right uppercase tracking-widest">
        Interactive Domain Topology <br/>
        Drag to rotate
      </div>
    </div>
  );
}

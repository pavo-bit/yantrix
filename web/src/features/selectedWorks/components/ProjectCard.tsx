"use client";

import Image from "next/image";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { springs } from "@/components/motion/springs";

type ProjectMedia = { url: string; type: string };
type Category = { name: string };
type Technology = { name: string };

export type Project = {
  id: string;
  title: string;
  slug: string;
  description: string;
  year: number;
  client: string | null;
  media: ProjectMedia[];
  categories: Category[];
  technologies: Technology[];
};

export function ProjectCard({
  project,
  onSelect,
  index,
}: {
  project: Project;
  index: number;
  onSelect: (project: Project) => void;
}) {
  const imageUrl = project.media[0]?.url || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop";

  const reduce = useReducedMotion();
  const tiltX = useSpring(0, { stiffness: 150, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 150, damping: 18 });
  const lightX = useMotionValue(50);
  const lightY = useMotionValue(50);
  const sheen = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, rgba(235,242,255,0.28), transparent 45%)`;

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    tiltY.set((px - 0.5) * 9);
    tiltX.set((0.5 - py) * 9);
    lightX.set(px * 100);
    lightY.set(py * 100);
  };
  const onPointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      className="project-card flex-shrink-0 mx-4 w-[78vw] md:w-[40vw] lg:w-[34vw]"
      initial={{ opacity: 0, y: 64 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{ ...springs.soft, delay: Math.min(index, 3) * 0.09 }}
    >
      <motion.div
        style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 1100 }}
        whileTap={{ scale: 0.98 }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        role="button"
        tabIndex={0}
        onClick={() => onSelect(project)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(project);
          }
        }}
        className="group cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-electric-cyan)]"
      >
        <motion.div
          className="relative h-[46vh] overflow-hidden rounded-2xl border border-white/15 bg-[linear-gradient(145deg,#182033,#090d17)]"
          initial={{ clipPath: "inset(14% 8% 14% 8% round 16px)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0% round 16px)" }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: Math.min(index, 3) * 0.09 }}
        >
          <Image
            src={imageUrl}
            alt={project.title}
            fill
            unoptimized={!imageUrl.startsWith("https://images.unsplash.com/")}
            sizes="(min-width: 1024px) 34vw, (min-width: 768px) 40vw, 78vw"
            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
          />
          <motion.div aria-hidden style={{ background: sheen }} className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </motion.div>

        {/* Always-visible caption */}
        <div className="flex items-start justify-between gap-4 px-1 pt-4">
          <div>
            <h3 className="font-editorial text-3xl md:text-4xl font-light text-white">{project.title}</h3>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-muted-silver)] mt-1">
              {[project.client, project.year, project.categories.map((c) => c.name).join(" / ")].filter(Boolean).join(" · ")}
            </p>
          </div>
          <span aria-hidden className="mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-all duration-500 group-hover:-rotate-45 group-hover:bg-white group-hover:text-[#05070d]">
            →
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

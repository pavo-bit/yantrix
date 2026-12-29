"use client";

import { motion } from "framer-motion";
import { springs } from "./springs";

/** Fades and lifts content in when it enters the viewport, and back out when it leaves. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 36,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: false, amount: 0.2 }}
      variants={{
        hidden: { opacity: 0, y, filter: "blur(8px)", transition: { duration: 0.3 } },
        shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { ...springs.soft, delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

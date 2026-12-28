import { HTMLAttributes } from "react";

export function GlassPanel({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div 
      className={`bg-white/5 backdrop-blur-md border border-white/10 rounded-sm relative overflow-hidden ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

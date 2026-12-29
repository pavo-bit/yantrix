import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`bg-[#0F1014] border border-[#C5CBD3]/20 rounded-none p-8 transition-colors duration-200 hover:border-[#C5CBD3]/45 ${className}`}
    >
      {children}
    </div>
  );
}

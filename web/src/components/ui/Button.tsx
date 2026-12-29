import Link from "next/link";
import type { ReactNode } from "react";

interface ButtonProps {
  href?: string;
  variant?: "primary" | "secondary";
  children: ReactNode;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
}

const baseClasses =
  "inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-none text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

const variantClasses = {
  primary: "silver-foil-btn",
  secondary:
    "bg-transparent border border-[#C5CBD3]/35 text-[#EEF0F4] hover:border-[#C5CBD3] hover:bg-[#0F1014]",
};

export function Button({
  href,
  variant = "primary",
  children,
  className = "",
  type = "button",
  disabled,
  onClick,
}: ButtonProps) {
  const classes = `${baseClasses} ${variantClasses[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={classes}
    >
      {children}
    </button>
  );
}

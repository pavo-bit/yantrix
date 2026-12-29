import type { ReactNode } from "react";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

export function Field({
  id,
  label,
  error,
  hint,
  required,
  children,
}: FieldProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-xs font-medium uppercase tracking-[0.16em] text-[#C5CBD3]"
      >
        {label}
        {required && (
          <span className="text-[#EEF0F4] ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-[#A9AFB9]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-[#F4F6F9] border-l-2 border-[#C5CBD3] pl-2.5 py-0.5">
          {error}
        </p>
      )}
    </div>
  );
}

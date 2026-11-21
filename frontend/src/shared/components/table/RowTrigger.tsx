import type { ReactNode } from "react";

interface RowTriggerProps {
  label: string;
  selected: boolean;
  controls: string;
  className?: string;
  children: ReactNode;
}

export function RowTrigger({
  label,
  selected,
  controls,
  className = "",
  children,
}: RowTriggerProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={selected}
      aria-controls={selected ? controls : undefined}
      className={`block max-w-full cursor-pointer rounded-md text-left leading-[1.3] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus ${className}`}
    >
      {children}
    </button>
  );
}

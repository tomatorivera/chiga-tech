import type { ReactNode } from "react";

interface SelectableRowProps {
  selected: boolean;
  onSelect: (trigger: HTMLButtonElement) => void;
  animate?: boolean;
  className?: string;
  children: ReactNode;
}

export function SelectableRow({
  selected,
  onSelect,
  animate = false,
  className = "",
  children,
}: SelectableRowProps) {
  return (
    <tr
      onClick={(event) => {
        const trigger = event.currentTarget.querySelector("button");
        if (trigger) onSelect(trigger);
      }}
      className={`group cursor-pointer *:transition-colors *:first:rounded-l-lg *:last:rounded-r-lg ${
        selected ? "*:bg-selected" : "hover:*:bg-canvas"
      } ${animate ? "motion-safe:animate-row-in motion-safe:[animation-delay:calc(min(sibling-index()-1,8)*35ms)]" : ""} ${className}`}
    >
      {children}
    </tr>
  );
}

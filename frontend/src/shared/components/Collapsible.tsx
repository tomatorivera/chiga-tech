import type { ReactNode } from "react";

interface CollapsibleProps {
  open: boolean;
  children: ReactNode;
}

// Anima la altura sin desmontar el contenido, cerrado queda invisible y fuera del orden de Tab.
export function Collapsible({ open, children }: CollapsibleProps) {
  return (
    <div
      className={`grid motion-reduce:[transition:none] ${
        open
          ? "visible grid-rows-[1fr] opacity-100 [transition:grid-template-rows_520ms_var(--ease-settle),opacity_280ms_ease-out_40ms,visibility_0s]"
          : "invisible grid-rows-[0fr] opacity-0 [transition:grid-template-rows_420ms_var(--ease-settle),opacity_200ms_ease-out,visibility_0s_linear_420ms]"
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

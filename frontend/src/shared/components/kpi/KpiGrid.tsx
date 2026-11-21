import type { ReactNode } from "react";

export function KpiGrid({ children }: { children: ReactNode }) {
  return (
    <dl className="grid grid-cols-1 gap-2.5 min-[640px]:flex min-[640px]:flex-wrap min-[640px]:gap-4">
      {children}
    </dl>
  );
}

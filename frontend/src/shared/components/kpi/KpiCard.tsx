import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { Tone } from "../../types/components.types";
import { toneTextClassName } from "../../utils/tone";

interface KpiCardProps {
  label: string;
  icon: LucideIcon;
  tone: Tone;
  value: ReactNode;
  highlighted?: boolean;
  children: ReactNode;
}

export function KpiCard({
  label,
  icon: Icon,
  tone,
  value,
  highlighted = false,
  children,
}: KpiCardProps) {
  const secondaryText = highlighted ? "text-white/80" : "text-muted";

  return (
    <div
      className={`grid min-w-0 grid-cols-1 rounded-2xl pt-4.5 pr-5 pb-5 pl-6 min-[640px]:flex-[0_1_300px] max-[639px]:py-3.5 max-[639px]:pr-3 max-[639px]:pl-4 ${
        highlighted ? "bg-brand text-white" : "bg-surface-sunken"
      }`}
    >
      <dt
        className={`flex items-center justify-between gap-3 text-[15px] max-[639px]:text-sm ${secondaryText}`}
      >
        {label}
        <span
          aria-hidden="true"
          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] max-[639px]:size-7.5 max-[639px]:rounded-lg ${
            highlighted ? "bg-white/10 text-accent" : `bg-surface ${toneTextClassName[tone]}`
          }`}
        >
          <Icon size={19} className="max-[639px]:size-4" />
        </span>
      </dt>
      <dd className="mt-3 font-display text-[40px] leading-none font-bold tracking-[-0.03em] tabular-nums max-[639px]:mt-2 max-[639px]:text-[30px]">
        {value}
      </dd>
      <dd className={`mt-2.5 text-sm tabular-nums max-[639px]:text-[13px] ${secondaryText}`}>
        {children}
      </dd>
    </div>
  );
}

import type { ReactNode } from "react";
import { CircleAlert, Info, TriangleAlert, type LucideIcon } from "lucide-react";
import type { Tone } from "../types/components.types";

type NoticeTone = Extract<Tone, "danger" | "warning"> | "info";

interface NoticeProps {
  tone: NoticeTone;
  title?: string;
  icon?: LucideIcon;
  live?: boolean;
  children: ReactNode;
}

const defaultIcon: Record<NoticeTone, LucideIcon> = {
  danger: CircleAlert,
  warning: TriangleAlert,
  info: Info,
};

const compactClassName: Record<NoticeTone, string> = {
  danger: "border border-danger-line bg-danger-surface text-danger-ink",
  warning: "bg-warning-surface text-warning-ink",
  info: "bg-canvas text-ink-soft",
};

const detailedClassName: Record<NoticeTone, { box: string; icon: string }> = {
  danger: {
    box: "bg-danger-surface text-danger-ink",
    icon: "bg-danger-ink",
  },
  warning: {
    box: "bg-warning-surface text-warning-ink",
    icon: "bg-warning-ink",
  },
  info: {
    box: "bg-canvas text-ink-soft",
    icon: "bg-ink-soft",
  },
};

export function Notice({ tone, title, icon, live = false, children }: NoticeProps) {
  const Icon = icon ?? defaultIcon[tone];
  const role = live ? "alert" : "note";

  if (!title) {
    return (
      <p
        role={role}
        className={`flex items-start gap-2.5 rounded-lg px-3.5 py-3 text-sm ${compactClassName[tone]}`}
      >
        <Icon size={18} aria-hidden="true" className="mt-px shrink-0" />
        {children}
      </p>
    );
  }

  return (
    <div role={role} className={`flex gap-3.5 rounded-xl p-4 ${detailedClassName[tone].box}`}>
      <span
        aria-hidden="true"
        className={`inline-flex size-10 flex-none items-center justify-center rounded-full text-white ${detailedClassName[tone].icon}`}
      >
        <Icon size={20} strokeWidth={2.2} />
      </span>
      <span className="flex flex-col gap-0.5">
        <strong className="font-bold">{title}</strong>
        {children}
      </span>
    </div>
  );
}

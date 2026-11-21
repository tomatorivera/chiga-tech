import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface px-6 py-14 text-center">
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      <p className="text-muted">{description}</p>
      {action}
    </div>
  );
}

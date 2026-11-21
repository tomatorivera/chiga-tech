import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="bg-surface px-8 py-6 max-[639px]:px-4">
      <div className="mx-auto flex max-w-350 flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <hgroup className="flex flex-col gap-1">
          <h1
            tabIndex={-1}
            className="font-display text-[38px] leading-[1.05] font-bold tracking-[-0.03em] text-ink focus:outline-none max-[639px]:text-[30px]"
          >
            {title}
          </h1>
          <p className="text-muted">{description}</p>
        </hgroup>
        {actions && (
          <div className="flex flex-wrap gap-3 max-[639px]:w-full max-[639px]:*:flex-1 max-[639px]:*:px-3">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}

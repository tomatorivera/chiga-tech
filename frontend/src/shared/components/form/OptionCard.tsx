import type { LucideIcon } from "lucide-react";

interface OptionCardProps {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  icon: LucideIcon;
  title: string;
  description: string;
}

export function OptionCard({
  name,
  value,
  checked,
  onChange,
  icon: Icon,
  title,
  description,
}: OptionCardProps) {
  return (
    <label className="group flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-3.5 text-left text-ink transition-[border-color,background-color] hover:border-line-control has-checked:border-2 has-checked:border-focus has-checked:bg-selected has-checked:p-3.25 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className="inline-flex size-8 flex-none items-center justify-center rounded-lg bg-surface-sunken text-ink-soft group-has-checked:bg-primary group-has-checked:text-white"
      >
        <Icon size={18} />
      </span>
      <span className="flex flex-col gap-0.5">
        <strong className="font-semibold">{title}</strong>
        <span className="text-sm text-ink-soft">{description}</span>
      </span>
    </label>
  );
}

import { useId } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import type { SelectOption } from "../../types/components.types";

interface SelectFieldProps {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  icon?: LucideIcon;
  className?: string;
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  icon: Icon,
  className = "",
}: SelectFieldProps) {
  const id = useId();

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="relative field">
        {Icon && (
          <Icon
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 text-muted"
          />
        )}
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`h-full w-full cursor-pointer appearance-none rounded-lg bg-transparent pr-9 text-base font-semibold text-ink outline-none ${
            Icon ? "pl-10" : "pl-4"
          }`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 text-ink-soft"
        />
      </div>
    </div>
  );
}

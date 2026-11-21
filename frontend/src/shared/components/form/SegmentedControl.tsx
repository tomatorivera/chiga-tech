import { useId } from "react";
import type { SegmentedOption } from "../../types/components.types";
import { toneTextClassName } from "../../utils/tone";

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  className = "",
}: SegmentedControlProps<T>) {
  const labelId = useId();
  const selectedIndex = options.findIndex((option) => option.value === value);
  const markerWidth = `calc((100% - ${8 + (options.length - 1) * 4}px) / ${options.length})`;

  return (
    <div className={`flex min-w-0 max-w-full flex-col gap-2 ${className}`}>
      <span id={labelId} className="field-label">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        className="relative inline-grid max-w-full auto-cols-fr grid-flow-col gap-1 overflow-x-auto rounded-[10px] bg-surface-sunken p-1 scrollbar-none max-[639px]:grid"
      >
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 rounded-[7px] bg-surface shadow-[0_1px_3px_rgb(23_59_50/0.14)] transition-transform duration-560 ease-spring motion-reduce:transition-none"
          style={{
            width: markerWidth,
            transform: `translateX(calc(${selectedIndex * 100}% + ${selectedIndex * 4}px))`,
          }}
        />
        {options.map(({ value: optionValue, label: optionLabel, count, icon: Icon, tone }) => (
          <button
            key={optionValue}
            type="button"
            aria-pressed={value === optionValue}
            onClick={() => onChange(optionValue)}
            className={`relative inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[7px] px-3 text-base whitespace-nowrap transition-colors duration-220 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-[pressed=false]:hover:bg-band min-[1280px]:max-[1365px]:px-2 max-[639px]:gap-1.5 max-[639px]:px-1 max-[639px]:text-sm ${
              value === optionValue ? "text-ink" : "text-ink-soft"
            }`}
          >
            {Icon && (
              <Icon
                size={16}
                aria-hidden="true"
                className={`shrink-0 max-[639px]:hidden ${tone ? toneTextClassName[tone] : ""}`}
              />
            )}
            {optionLabel}
            {count !== undefined && (
              <>
                {" "}
                <span className="text-ink-soft tabular-nums max-[639px]:hidden">({count})</span>
              </>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface DetailFieldProps {
  icon: LucideIcon;
  label: string;
  valueClassName?: string;
  children: ReactNode;
}

// Un dato del panel de detalle: ícono a la izquierda, etiqueta y valor. Va dentro de un <dl>.
export function DetailField({ icon: Icon, label, valueClassName, children }: DetailFieldProps) {
  return (
    <div className="relative flex min-w-0 flex-col gap-1 pl-12">
      <dt className="detail-label">
        <span
          aria-hidden="true"
          className="absolute top-0 left-0 inline-flex size-9 items-center justify-center rounded-lg bg-canvas text-ink-soft"
        >
          <Icon size={18} />
        </span>
        {label}
      </dt>
      <dd className={valueClassName}>{children}</dd>
    </div>
  );
}

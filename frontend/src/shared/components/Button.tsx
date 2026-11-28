import type { ComponentProps } from "react";
import { LoaderCircle, type LucideIcon } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-solid";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: "default" | "row";
  icon?: LucideIcon;
  loading?: boolean;
  loadingText?: string;
}

const baseClassName =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition-[background-color,border-color,box-shadow,translate] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:not-aria-busy:cursor-not-allowed disabled:not-aria-busy:opacity-55 aria-busy:cursor-wait";

const variantClassName: Record<ButtonVariant, string> = {
  primary:
    "bg-primary px-5 text-white shadow-action enabled:hover:bg-primary-hover enabled:hover:shadow-action-hover motion-safe:enabled:active:translate-y-px",
  secondary:
    "border border-line bg-surface px-4 text-ink-soft enabled:hover:border-line-strong enabled:hover:bg-canvas",
  ghost: "px-3 text-ink-soft enabled:hover:bg-surface-sunken",
  danger:
    "border border-line bg-surface px-4 text-danger-ink enabled:hover:border-danger-line enabled:hover:bg-danger-surface",
  "danger-solid": "bg-danger-ink px-[18px] font-bold text-white enabled:hover:bg-[#a52417]",
};

export function Button({
  variant = "secondary",
  size = "default",
  icon: Icon,
  loading = false,
  loadingText,
  disabled,
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const iconOnly = children === undefined;
  const sizeClassName = size === "row" ? "min-h-9" : "min-h-11";
  const shapeClassName = iconOnly
    ? `${size === "row" ? "size-9" : "size-11"} px-0!`
    : sizeClassName;
  const ShownIcon = loading ? LoaderCircle : Icon;

  return (
    <button
      type={type}
      disabled={(disabled ?? false) || loading}
      aria-busy={loading || undefined}
      className={`${baseClassName} ${variantClassName[variant]} ${shapeClassName} ${className}`}
      {...props}
    >
      {ShownIcon && (
        <ShownIcon
          size={iconOnly ? 20 : 18}
          aria-hidden="true"
          className={`shrink-0 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`}
        />
      )}
      {loading && loadingText ? loadingText : children}
    </button>
  );
}

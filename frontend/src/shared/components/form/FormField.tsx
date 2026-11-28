import type { ReactNode } from "react";

interface FormFieldProps {
  label: ReactNode;
  htmlFor: string;
  messageId: string;
  hideLabel?: boolean;
  optional?: boolean;
  error?: boolean;
  message?: ReactNode;
  characterCount?: { current: number; max: number };
  className?: string;
  children: ReactNode;
}

// La caja del control es el hijo `.field`: quien usa FormField la estiliza desde className con [&>.field]:...
export function FormField({
  label,
  htmlFor,
  messageId,
  hideLabel = false,
  optional = false,
  error = false,
  message,
  characterCount,
  className = "",
  children,
}: FormFieldProps) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label
        htmlFor={htmlFor}
        className={hideLabel ? "sr-only" : "text-sm font-semibold text-ink-soft"}
      >
        {label}
        {optional && <span className="font-normal text-muted"> (opcional)</span>}
      </label>

      <div className={`field ${error ? "border-danger-ink!" : ""}`}>{children}</div>

      {(message || characterCount) && (
        <div className="flex justify-between gap-3">
          {message ? (
            <p
              id={messageId}
              aria-live="polite"
              className={`text-[13px] ${error ? "font-semibold text-danger-ink" : "text-muted"}`}
            >
              {message}
            </p>
          ) : (
            <span />
          )}
          {characterCount && (
            <span aria-hidden="true" className="flex-none text-[13px] text-muted tabular-nums">
              {characterCount.current}/{characterCount.max}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

import { useId, type ComponentProps, type ReactNode } from "react";
import { FormField } from "./FormField";

interface TextFieldProps extends Omit<
  ComponentProps<"input">,
  "id" | "value" | "onChange" | "className"
> {
  label: ReactNode;
  value: string;
  onValueChange: (value: string) => void;
  hideLabel?: boolean;
  optional?: boolean;
  error?: boolean;
  message?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  align?: "left" | "right";
  mono?: boolean;
  className?: string;
}

export function TextField({
  label,
  value,
  onValueChange,
  hideLabel,
  optional,
  error = false,
  message,
  leading,
  trailing,
  align = "left",
  mono = false,
  className,
  ...inputProps
}: TextFieldProps) {
  const id = useId();
  const messageId = `${id}-mensaje`;

  return (
    <FormField
      label={label}
      htmlFor={id}
      messageId={messageId}
      hideLabel={hideLabel}
      optional={optional}
      error={error}
      message={message}
      className={`[&>.field]:gap-2.5 [&>.field]:px-3 ${className ?? ""}`}
    >
      {leading && (
        <span aria-hidden="true" className="flex-none font-semibold text-muted">
          {leading}
        </span>
      )}
      <input
        id={id}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        autoComplete="off"
        aria-invalid={error}
        aria-describedby={message ? messageId : undefined}
        className={`h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none ${
          align === "right" ? "text-right tabular-nums" : ""
        } ${mono ? "font-mono text-[15px]" : ""}`}
        {...inputProps}
      />
      {trailing && (
        <span aria-hidden="true" className="flex-none text-muted">
          {trailing}
        </span>
      )}
    </FormField>
  );
}

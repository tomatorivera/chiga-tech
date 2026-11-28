import { useId, type ComponentProps, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { FormField } from "./FormField";

interface FormSelectProps extends Omit<
  ComponentProps<"select">,
  "id" | "value" | "onChange" | "className"
> {
  label: ReactNode;
  value: string;
  onValueChange: (value: string) => void;
  hideLabel?: boolean;
  optional?: boolean;
  error?: boolean;
  message?: ReactNode;
  placeholder?: boolean;
  className?: string;
}

export function FormSelect({
  label,
  value,
  onValueChange,
  hideLabel,
  optional,
  error = false,
  message,
  placeholder = false,
  className,
  children,
  ...selectProps
}: FormSelectProps) {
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
      className={`[&>.field]:relative [&>.field]:has-disabled:bg-canvas ${className ?? ""}`}
    >
      <select
        id={id}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-invalid={error}
        aria-describedby={message ? messageId : undefined}
        className={`h-full w-full cursor-pointer appearance-none rounded-lg bg-transparent pr-9 pl-3 text-base outline-none disabled:cursor-not-allowed ${
          placeholder ? "text-muted" : "text-ink"
        }`}
        {...selectProps}
      >
        {children}
      </select>
      <ChevronDown
        size={18}
        aria-hidden="true"
        className="pointer-events-none absolute right-3 text-ink-soft"
      />
    </FormField>
  );
}

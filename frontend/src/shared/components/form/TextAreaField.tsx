import { useId, type ComponentProps, type ReactNode } from "react";
import { FormField } from "./FormField";

interface TextAreaFieldProps extends Omit<
  ComponentProps<"textarea">,
  "id" | "value" | "onChange" | "className"
> {
  label: ReactNode;
  value: string;
  onValueChange: (value: string) => void;
  error?: boolean;
  message?: ReactNode;
  className?: string;
}

export function TextAreaField({
  label,
  value,
  onValueChange,
  error = false,
  message,
  maxLength,
  className,
  ...textareaProps
}: TextAreaFieldProps) {
  const id = useId();
  const messageId = `${id}-mensaje`;

  return (
    <FormField
      label={label}
      htmlFor={id}
      messageId={messageId}
      error={error}
      message={message}
      characterCount={maxLength ? { current: value.length, max: maxLength } : undefined}
      className={`[&>.field]:h-auto [&>.field]:items-start [&>.field]:px-3 [&>.field]:py-2.5 ${className ?? ""}`}
    >
      <textarea
        id={id}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        maxLength={maxLength}
        aria-invalid={error}
        aria-describedby={message ? messageId : undefined}
        className="block min-h-13 w-full resize-y bg-transparent text-base leading-[1.45] text-ink outline-none"
        {...textareaProps}
      />
    </FormField>
  );
}

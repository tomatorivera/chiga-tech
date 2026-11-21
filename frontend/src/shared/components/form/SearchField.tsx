import { useId, useRef, type RefObject } from "react";
import { Search, X } from "lucide-react";
import { useFocusShortcut } from "../../hooks/useFocusShortcut";
import { Button } from "../Button";

interface SearchFieldProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  ref?: RefObject<HTMLInputElement | null>;
  shortcut?: boolean;
  className?: string;
}

export function SearchField({
  label,
  value,
  onValueChange,
  placeholder,
  ref,
  shortcut = true,
  className = "",
}: SearchFieldProps) {
  const id = useId();
  const ownRef = useRef<HTMLInputElement>(null);
  const inputRef = ref ?? ownRef;

  useFocusShortcut(inputRef, shortcut);

  const clear = () => {
    onValueChange("");
    inputRef.current?.focus();
  };

  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="field gap-3 pr-2.5 pl-3.5">
        <Search size={20} aria-hidden="true" className="shrink-0 text-muted" />
        <input
          ref={inputRef}
          id={id}
          type="search"
          autoComplete="off"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
          placeholder={placeholder}
          className="h-full w-0 min-w-0 flex-1 scroll-mt-4 bg-transparent text-base text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:appearance-none"
        />
        {value !== "" && (
          <Button
            variant="ghost"
            icon={X}
            aria-label="Borrar búsqueda"
            title="Borrar búsqueda"
            onClick={clear}
            className="shrink-0"
          />
        )}
        {shortcut && (
          <kbd className="shrink-0 rounded-md bg-canvas px-2 py-0.75 font-mono text-[13px] font-semibold text-ink-soft max-[639px]:hidden">
            F2
          </kbd>
        )}
      </div>
    </div>
  );
}

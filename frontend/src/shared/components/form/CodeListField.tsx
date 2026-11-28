import type { ComponentProps, ReactNode } from "react";
import { Barcode, X } from "lucide-react";
import { validarCodigo } from "../../utils/codigos";
import { TextField } from "./TextField";

interface CodeListFieldProps extends Omit<
  ComponentProps<"input">,
  "id" | "value" | "onChange" | "className"
> {
  label: ReactNode;
  value: string;
  onValueChange: (value: string) => void;
  codigos: string[];
  onCodigosChange: (codigos: string[]) => void;
  codigosExistentes: Record<string, string>;
  error?: boolean;
  message?: ReactNode;
}

export function CodeListField({
  value,
  onValueChange,
  codigos,
  onCodigosChange,
  codigosExistentes,
  error = false,
  message,
  ...textFieldProps
}: CodeListFieldProps) {
  const pendiente = value.trim();
  const problema = pendiente ? validarCodigo(pendiente, codigos, codigosExistentes) : null;

  const sumar = () => {
    if (!pendiente || problema) return;
    onCodigosChange([...codigos, pendiente]);
    onValueChange("");
  };

  return (
    <div className="flex flex-col gap-2">
      <TextField
        {...textFieldProps}
        mono
        value={value}
        onValueChange={onValueChange}
        error={error || problema !== null}
        message={problema ?? message}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          sumar();
        }}
      />
      {codigos.length > 0 && (
        <ul aria-label="Códigos cargados" className="flex flex-wrap gap-2">
          {codigos.map((codigo) => (
            <li
              key={codigo}
              className="flex items-center gap-1 rounded-lg bg-canvas py-0.5 pr-1 pl-2 font-mono text-[15px]"
            >
              <Barcode size={15} aria-hidden="true" className="mr-0.5 text-muted" />
              {codigo}
              <button
                type="button"
                aria-label={`Quitar código ${codigo}`}
                onClick={() => onCodigosChange(codigos.filter((actual) => actual !== codigo))}
                className="grid size-6 cursor-pointer place-items-center rounded-md text-muted transition-colors hover:text-danger-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus"
              >
                <X size={14} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

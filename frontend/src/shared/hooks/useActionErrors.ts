import { useState } from "react";
import type { ActionStatus } from "../types/action.types";

// Errores del último envío, sin los de los campos editados desde entonces. Ignora el estado que ya
// estaba al montarse: viene de un formulario anterior que usó la misma acción.
export function useActionErrors<TField extends string>(state: ActionStatus<TField>) {
  const [initial] = useState(state);
  const [edited, setEdited] = useState({ state, fields: new Set<string>() });

  const current = state !== initial && state.status === "error" ? state : null;
  const editedFields = edited.state === state ? edited.fields : new Set<string>();

  const fieldErrors: Partial<Record<TField, string>> = {};
  for (const [field, message] of Object.entries<string | undefined>(current?.fieldErrors ?? {})) {
    if (message && !editedFields.has(field)) fieldErrors[field as TField] = message;
  }

  return {
    fieldErrors,
    message: current?.message,
    markEdited: (field: string) => {
      if (!editedFields.has(field)) setEdited({ state, fields: new Set(editedFields).add(field) });
    },
  };
}

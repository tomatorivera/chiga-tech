import type { ComponentProps } from "react";

const headerCellClassName =
  "h-13 border-b-8 border-transparent bg-band bg-clip-padding px-3 text-left text-sm font-medium text-ink-soft first:rounded-l-lg last:rounded-r-lg";

export function TableHeaderCell({ className = "", ...props }: ComponentProps<"th">) {
  return <th scope="col" className={`${headerCellClassName} ${className}`} {...props} />;
}

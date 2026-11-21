import { CircleArrowRight } from "lucide-react";

interface RowArrowCellProps {
  selected: boolean;
  className?: string;
}

export function RowArrowCell({ selected, className = "" }: RowArrowCellProps) {
  return (
    <td className={`py-2 pr-2 pl-0 text-right ${className}`}>
      <CircleArrowRight
        size={24}
        strokeWidth={selected ? 2.6 : 2}
        aria-hidden="true"
        className={`inline-block align-middle transition-[translate,color] group-hover:translate-x-0.5 group-hover:text-ink ${
          selected ? "text-brand" : "text-line-control"
        }`}
      />
    </td>
  );
}

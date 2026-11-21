interface TableSkeletonProps {
  label: string;
  rows?: number;
  columns?: number[];
}

export function TableSkeleton({ label, rows = 6, columns = [3, 1.4, 1, 1] }: TableSkeletonProps) {
  return (
    <div role="status" aria-label={label} className="rounded-2xl bg-surface px-6 py-5">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} aria-hidden="true" className="flex h-16 items-center gap-6">
          {columns.map((width, column) => (
            <span
              key={column}
              style={{ flex: width }}
              className="h-3.5 rounded bg-surface-sunken motion-safe:animate-skeleton"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

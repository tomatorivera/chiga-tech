import { Check } from "lucide-react";

export function Toast({ message }: { message: string | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed right-6 bottom-6 z-30 max-[639px]:right-4 max-[639px]:bottom-4 max-[639px]:left-4"
    >
      {message && (
        <p className="ml-auto flex max-w-105 items-center gap-2.5 rounded-xl bg-brand px-4.5 py-3.5 font-semibold text-white shadow-[0_12px_32px_rgb(23_59_50/0.2)] motion-safe:animate-enter max-[639px]:max-w-none">
          <Check size={18} strokeWidth={2.4} aria-hidden="true" className="shrink-0 text-accent" />
          {message}
        </p>
      )}
    </div>
  );
}

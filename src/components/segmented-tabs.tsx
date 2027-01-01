import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A few choices in one row, where one is always chosen. */
export function SegmentedTabs<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T | undefined;
  options: readonly (readonly [value: T, text: ReactNode])[];
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex rounded-lg bg-muted p-0.5 text-xs", className)}
    >
      {options.map(([option, text]) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={cn(
            "flex-auto rounded-md px-1 py-2 whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            option === value && "bg-background font-medium shadow-sm",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

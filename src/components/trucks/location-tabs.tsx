"use client";

import { LOCATION_FILTERS, LOCATION_LABELS, type LocationFilter } from "@/lib/call-status";
import { cn } from "@/lib/utils";

/** Filters by where the trucks are, with the number of trucks in each place. */
export function LocationTabs({
  value,
  counts,
  onChange,
}: {
  value: LocationFilter | undefined;
  counts: Record<LocationFilter, number>;
  onChange: (value: LocationFilter) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Location"
      className="grid grid-cols-4 rounded-lg bg-muted p-1 text-xs md:max-w-lg"
    >
      {LOCATION_FILTERS.map((location) => (
        <button
          key={location}
          type="button"
          aria-pressed={location === value}
          onClick={() => onChange(location)}
          className={cn(
            "rounded-md py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            location === value && "bg-background font-medium shadow-sm",
          )}
        >
          <span className="block">{LOCATION_LABELS[location]}</span>
          <span className="block tabular-nums">{counts[location].toLocaleString("en")}</span>
        </button>
      ))}
    </div>
  );
}

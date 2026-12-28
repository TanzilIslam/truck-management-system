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
      className="flex rounded-lg bg-muted p-0.5 text-xs md:max-w-lg"
    >
      {LOCATION_FILTERS.map((location) => (
        <button
          key={location}
          type="button"
          aria-pressed={location === value}
          onClick={() => onChange(location)}
          className={cn(
            "flex-auto rounded-md px-1 py-2 whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            location === value && "bg-background font-medium shadow-sm",
          )}
        >
          {LOCATION_LABELS[location]}{" "}
          <span className={cn("tabular-nums", location !== value && "text-muted-foreground")}>
            {counts[location].toLocaleString("en")}
          </span>
        </button>
      ))}
    </div>
  );
}

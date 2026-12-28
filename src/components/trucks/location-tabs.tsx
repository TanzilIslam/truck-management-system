"use client";

import { LOCATION_FILTERS, type LocationFilter } from "@/lib/call-status";
import { cn } from "@/lib/utils";

const LABELS: Record<LocationFilter, string> = {
  call: "Can call",
  near: "In Bhola",
  coming: "Coming",
  wait: "Not now",
  all: "All",
};

/** Filters by where the trucks are, with the number of trucks in each place. */
export function LocationTabs({
  value,
  counts,
  onChange,
}: {
  value: LocationFilter;
  counts: Record<LocationFilter, number>;
  onChange: (value: LocationFilter) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Location"
      className="grid grid-cols-5 rounded-lg bg-muted p-1 text-xs md:max-w-lg"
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
          <span className="block">{LABELS[location]}</span>
          <span className="block tabular-nums">{counts[location].toLocaleString("en")}</span>
        </button>
      ))}
    </div>
  );
}

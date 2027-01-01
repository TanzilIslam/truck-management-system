"use client";

import { SegmentedTabs } from "@/components/segmented-tabs";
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
    <SegmentedTabs
      label="Location"
      className="md:max-w-lg"
      value={value}
      onChange={onChange}
      options={LOCATION_FILTERS.map((location) => [
        location,
        <>
          {LOCATION_LABELS[location]}{" "}
          <span className={cn("tabular-nums", location !== value && "text-muted-foreground")}>
            {counts[location].toLocaleString("en")}
          </span>
        </>,
      ])}
    />
  );
}

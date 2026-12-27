"use client";

import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";

import { FilterBar } from "@/components/filter-bar";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { DIVISIONS } from "@/lib/geo";
import { TRUCK_TYPES } from "@/lib/options";
import type { TruckFilters } from "@/lib/truck-schema";

type Values = Omit<TruckFilters, "page">;

const DEFAULTS = { status: "active", sort: "newest" } as const;

function toParams(values: Values) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value && value !== DEFAULTS[key as keyof typeof DEFAULTS]) {
      params.set(key, String(value));
    }
  }
  return params;
}

function toUrl(values: Values) {
  const query = toParams(values).toString();
  return query ? `/trucks?${query}` : "/trucks";
}

export function TruckFilterBar({
  filters,
  sizes,
  tons,
}: {
  filters: Values;
  sizes: number[];
  tons: number[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useOptimistic(filters);
  const [search, setSearch] = useState(filters.q ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function apply(next: Values) {
    clearTimeout(timer.current);
    startTransition(() => {
      setValues(next);
      router.replace(toUrl(next), { scroll: false });
    });
  }

  function onSearch(text: string) {
    setSearch(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => apply({ ...values, q: text.trim() }), 350);
  }

  // Selects also apply any search text still waiting for its timer.
  const select = (key: keyof Values, label: string, options: [string, string][]) => (
    <NativeSelect
      aria-label={label}
      className="w-full"
      value={String(values[key] ?? "")}
      onChange={(e) =>
        apply({ ...values, q: search.trim(), [key]: e.target.value } as Values)
      }
    >
      {!(key in DEFAULTS) && <NativeSelectOption value="">{label}</NativeSelectOption>}
      {options.map(([value, text]) => (
        <NativeSelectOption key={value} value={value}>
          {text}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );

  const activeCount = [...toParams(values).keys()].filter(
    (key) => key !== "q" && key !== "chalan",
  ).length;

  return (
    <FilterBar
      pending={pending}
      activeCount={activeCount}
      onClear={() => {
        setSearch("");
        apply({ ...DEFAULTS, chalan: values.chalan });
      }}
      search={
        <Input
          type="search"
          aria-label="Search trucks"
          placeholder="Search truck number, driver, owner or phone"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      }
    >
      {select("size", "Any size", sizes.map((n) => [String(n), `${n} ft`]))}
      {select("ton", "Any ton", tons.map((n) => [String(n), `${n} ton`]))}
      {select("rotation", "Any rotation", DIVISIONS.map((d) => [d, d]))}
      {select("type", "Any type", TRUCK_TYPES.map((t) => [t, t]))}
      {select("rating", "Any rating", [
        ["1", "Has a rating"],
        ["2", "2+ stars"],
        ["3", "3+ stars"],
        ["4", "4+ stars"],
        ["5", "5 stars"],
      ])}
      {select("status", "Status", [
        ["active", "Active"],
        ["inactive", "Inactive"],
        ["all", "Active and inactive"],
      ])}
      {select("sort", "Sort", [
        ["newest", "Newest first"],
        ["call", "Good to call first"],
        ["rating", "Best rating first"],
      ])}
    </FilterBar>
  );
}

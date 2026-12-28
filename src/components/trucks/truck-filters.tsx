"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";

import { FilterBar } from "@/components/filter-bar";
import { LocationTabs } from "@/components/trucks/location-tabs";
import { SavedSearches } from "@/components/trucks/saved-searches";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type { LocationFilter } from "@/lib/call-status";
import { DIVISIONS } from "@/lib/geo";
import { TRUCK_TYPES } from "@/lib/options";
import {
  DEFAULTS,
  toParams,
  toUrl,
  writeCookie,
  writeSavedSearches,
  type SavedSearch,
  type TruckSearch,
} from "@/lib/truck-search";

export function TruckFilterBar({
  filters,
  savedSearches,
  counts,
  sizes,
  tons,
}: {
  filters: TruckSearch;
  savedSearches: SavedSearch[];
  counts: Record<LocationFilter, number>;
  sizes: number[];
  tons: number[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useOptimistic(filters);
  const [searches, setSearches] = useState(savedSearches);
  const [search, setSearch] = useState(filters.q ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Puts the chosen tab in the address. Without it, the tab could change by
  // itself when a logged call moves a truck. A redirect would close the popup.
  const url = toUrl(filters);
  const isTextSearch = Boolean(filters.q);
  useEffect(() => {
    if (!isTextSearch && !new URLSearchParams(window.location.search).has("location")) {
      window.history.replaceState(null, "", url);
    }
  }, [url, isTextSearch]);

  function apply(next: TruckSearch) {
    clearTimeout(timer.current);
    // Opening the trucks page again brings these filters back.
    writeCookie(
      "lastSearch",
      toParams({ ...next, q: undefined, chalan: undefined }).toString(),
    );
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

  function onSearchesChange(next: SavedSearch[]) {
    setSearches(next);
    writeSavedSearches(next);
    // The trucks in the list also show which searches they fit.
    startTransition(() => router.refresh());
  }

  // Selects also apply any search text still waiting for its timer.
  const select = (key: keyof TruckSearch, label: string, options: [string, string][]) => (
    <NativeSelect
      aria-label={label}
      className="w-full"
      value={String(values[key] ?? "")}
      onChange={(e) =>
        apply({
          ...values,
          q: search.trim(),
          // Other trucks, so start again at the first tab that has some.
          location: key === "sort" ? values.location : undefined,
          [key]: e.target.value,
        } as TruckSearch)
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
    (key) => !["q", "chalan", "location"].includes(key),
  ).length;

  return (
    <>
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
            placeholder="Name, number or phone"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        }
        action={
          <Button size="icon" className="md:hidden" asChild>
            <Link href="/trucks/new" aria-label="Add truck">
              <PlusIcon />
            </Link>
          </Button>
        }
        below={
          <SavedSearches
            searches={searches}
            current={values}
            onSelect={(saved) => {
              setSearch("");
              apply({ ...values, q: undefined, location: undefined, ...saved });
            }}
            onChange={onSearchesChange}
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
          ["call", "Good to call first"],
          ["newest", "Newest first"],
          ["rating", "Best rating first"],
        ])}
      </FilterBar>
      {/* A text search looks everywhere. */}
      {!values.q && (
        <LocationTabs
          value={values.location}
          counts={counts}
          onChange={(location) => apply({ ...values, q: search.trim(), location })}
        />
      )}
    </>
  );
}

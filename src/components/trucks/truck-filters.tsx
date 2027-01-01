"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";

import { ChoiceButton } from "@/components/choice-button";
import { FilterBar } from "@/components/filter-bar";
import { SearchSelect } from "@/components/search-select";
import { LocationTabs } from "@/components/trucks/location-tabs";
import { RatingStars } from "@/components/trucks/rating-picker";
import { SavedSearches } from "@/components/trucks/saved-searches";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type { LocationFilter } from "@/lib/call-status";
import { DIVISIONS } from "@/lib/geo";
import { TRUCK_TYPES } from "@/lib/options";
import {
  DEFAULTS,
  SORT_LABELS,
  SORTS,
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
    if (pending || isTextSearch) return;
    // Later, because it stops any page or filter that is still loading.
    const later = setTimeout(() => {
      if (!new URLSearchParams(window.location.search).has("location")) {
        window.history.replaceState(null, "", url);
      }
    }, 300);
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest('a[href^="/"]')) clearTimeout(later);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      clearTimeout(later);
      document.removeEventListener("click", onClick, true);
    };
  }, [url, isTextSearch, pending]);

  function apply(next: TruckSearch) {
    clearTimeout(timer.current);
    // Opening the trucks page again brings these filters back.
    writeCookie(
      "lastSearch",
      toParams({ ...next, q: undefined, chalan: undefined, client: undefined }).toString(),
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

  // Also applies any search text still waiting for its timer.
  function applyFilter(key: keyof TruckSearch, value: string) {
    apply({
      ...values,
      q: search.trim(),
      // Other trucks, so start again at the first tab that has some.
      location: key === "sort" ? values.location : undefined,
      [key]: value,
    } as TruckSearch);
  }

  const select = (key: keyof TruckSearch, label: string, options: [string, string][]) => (
    <NativeSelect
      aria-label={label}
      className="w-full"
      value={String(values[key] ?? "")}
      onChange={(e) => applyFilter(key, e.target.value)}
    >
      {!(key in DEFAULTS) && <NativeSelectOption value="">{label}</NativeSelectOption>}
      {options.map(([value, text]) => (
        <NativeSelectOption key={value} value={value}>
          {text}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );

  // The filters on phones. Documents and status are only on wide screens,
  // to keep the popup short.
  const searchSelect = (
    key: "size" | "ton" | "rotation" | "sort",
    label: string,
    options: [string, string][],
  ) => (
    <SearchSelect
      name={key}
      label={label}
      options={options.map(([value, text]) => ({ value, label: text }))}
      value={String(values[key] ?? "")}
      onChange={(value) => applyFilter(key, value)}
      emptyLabel={key in DEFAULTS ? null : "Any"}
    />
  );

  const sizeOptions = sizes.map((n): [string, string] => [String(n), `${n} ft`]);
  const tonOptions = tons.map((n): [string, string] => [String(n), `${n} ton`]);
  const rotationOptions = DIVISIONS.map((d): [string, string] => [d, d]);
  const typeOptions = TRUCK_TYPES.map((t): [string, string] => [t, t]);
  const sortOptions = SORTS.map((sort): [string, string] => [sort, SORT_LABELS[sort]]);

  const activeCount = [...toParams(values).keys()].filter(
    (key) => !["q", "chalan", "client", "location"].includes(key),
  ).length;

  return (
    <>
      <FilterBar
        pending={pending}
        activeCount={activeCount}
        onClear={() => {
          setSearch("");
          apply({ ...DEFAULTS, chalan: values.chalan, client: values.client });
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
        popup={
          <div className="flex min-w-0 flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              {searchSelect("size", "Size (feet)", sizeOptions)}
              {searchSelect(
                "ton",
                "Capacity (ton)",
                tonOptions.filter(([ton]) => Number(ton) >= 7 || ton === String(values.ton)),
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {searchSelect("rotation", "Rotation", rotationOptions)}
              <div role="group" aria-label="Type" className="flex items-center gap-2">
                {/* A second tap removes the filter. */}
                {TRUCK_TYPES.map((type) => (
                  <ChoiceButton
                    key={type}
                    className="flex-auto px-1"
                    selected={values.type === type}
                    onClick={() => applyFilter("type", values.type === type ? "" : type)}
                  >
                    {type}
                  </ChoiceButton>
                ))}
              </div>
            </div>
            {searchSelect("sort", "Sort", sortOptions)}
          </div>
        }
        popupFooter={
          <div className="mr-auto -ml-2 flex items-center">
            <RatingStars
              orMore
              value={values.rating ?? 0}
              onChange={(rating) => applyFilter("rating", rating ? String(rating) : "")}
            />
            {/* 3 stars also finds 4 and 5. */}
            <span aria-hidden className="-ml-1 w-1 text-sm">
              {values.rating && values.rating < 5 ? "+" : ""}
            </span>
          </div>
        }
      >
        {select("size", "Any size", sizeOptions)}
        {select("ton", "Any ton", tonOptions)}
        {select("rotation", "Any rotation", rotationOptions)}
        {select("type", "Any type", typeOptions)}
        {select("rating", "Any rating", [
          ["1", "Has a rating"],
          ["2", "2+ stars"],
          ["3", "3+ stars"],
          ["4", "4+ stars"],
          ["5", "5 stars"],
        ])}
        {select("documents", "Any documents", [["yes", "Has documents"]])}
        {select("status", "Status", [
          ["active", "Active"],
          ["inactive", "Inactive"],
          ["all", "Active and inactive"],
        ])}
        {select("sort", "Sort", sortOptions)}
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

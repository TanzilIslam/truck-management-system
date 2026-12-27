"use client";

import { PlusIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  searchKey,
  searchLabel,
  toSavedSearch,
  type SavedSearch,
  type TruckSearch,
} from "@/lib/truck-search";

const MAX_SEARCHES = 10;

/** One button per order, to switch between the trucks each one needs. */
export function SavedSearches({
  searches,
  current,
  onSelect,
  onChange,
}: {
  searches: SavedSearch[];
  current: TruckSearch;
  onSelect: (search: SavedSearch) => void;
  onChange: (searches: SavedSearch[]) => void;
}) {
  const currentKey = searchKey(current);
  const isSaved = searches.some((search) => searchKey(search) === currentKey);
  const canSave = currentKey !== "" && !isSaved && searches.length < MAX_SEARCHES;
  if (searches.length === 0 && !canSave) return null;

  return (
    <div
      role="group"
      aria-label="Saved searches"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pt-2 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-1"
    >
      {canSave && (
        <Button
          variant="outline"
          size="sm"
          className="border-dashed"
          onClick={() => onChange([toSavedSearch(current), ...searches])}
        >
          <PlusIcon />
          Save search
        </Button>
      )}
      {searches.length > 0 && (
        <Button
          variant={currentKey === "" ? "default" : "outline"}
          size="sm"
          aria-pressed={currentKey === ""}
          onClick={() => onSelect(toSavedSearch({}))}
        >
          All
        </Button>
      )}
      {searches.map((search) => {
        const key = searchKey(search);
        const label = searchLabel(search);
        const selected = key === currentKey;
        return (
          <div key={key} className="flex shrink-0 gap-1">
            <Button
              variant={selected ? "default" : "outline"}
              size="sm"
              aria-pressed={selected}
              onClick={() => onSelect(search)}
            >
              {label}
            </Button>
            {selected && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove saved search ${label}`}
                onClick={() => onChange(searches.filter((s) => searchKey(s) !== key))}
              >
                <XIcon />
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}

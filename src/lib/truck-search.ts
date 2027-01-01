import type { TruckFilters } from "@/lib/truck-schema";

export type TruckSearch = Omit<TruckFilters, "page">;

/** What an order needs from a truck. Kept, so several orders can be worked on. */
export type SavedSearch = Pick<
  TruckSearch,
  "size" | "ton" | "type" | "rotation" | "rating"
>;

export const DEFAULTS = { status: "active", sort: "newest" } as const;

/** The orders of the truck list, in the order of the menu. */
export const SORTS = ["newest", "call", "oldest", "latest", "trips"] as const;

export const SORT_LABELS: Record<(typeof SORTS)[number], string> = {
  newest: "Newest added",
  call: "Best to call",
  oldest: "Longest not called",
  latest: "Latest call",
  trips: "Most trips",
};

export function toParams(values: Partial<TruckSearch>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value && value !== DEFAULTS[key as keyof typeof DEFAULTS]) {
      params.set(key, String(value));
    }
  }
  return params;
}

export function toUrl(values: Partial<TruckSearch>) {
  const query = toParams(values).toString();
  return query ? `/trucks?${query}` : "/trucks";
}

export function toSavedSearch(values: Partial<TruckSearch>): SavedSearch {
  const { size, ton, type, rotation, rating } = values;
  return { size, ton, type, rotation, rating };
}

/** Two searches for the same thing have the same key. Empty when it has no filters. */
export function searchKey(search: Partial<TruckSearch>) {
  return toParams(toSavedSearch(search)).toString();
}

export function searchLabel(search: SavedSearch) {
  return [
    search.size && `${search.size} ft`,
    search.ton && `${search.ton} ton`,
    search.type,
    search.rotation,
    search.rating && `${search.rating}+ stars`,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * The other searches a truck fits, short enough for one line in the list. The
 * list already shows the size and so on, so only the rotation is new.
 */
export function alsoFitsLabel(searches: SavedSearch[], current: Partial<TruckSearch>) {
  const labels = searches.map((search) =>
    search.rotation && search.rotation !== current.rotation
      ? search.rotation
      : searchLabel(search),
  );
  return [...new Set(labels)].join(", ");
}

/** The same rules as buildWhere() in src/server/trucks.ts. */
export function matchesSavedSearch(
  search: SavedSearch,
  truck: {
    truckSize: number | null;
    truckLoadCapacity: number | null;
    truckType: string | null;
    truckRotation: string[];
    rating: number | null;
  },
) {
  return (
    (!search.size || truck.truckSize === search.size) &&
    (!search.ton || truck.truckLoadCapacity === search.ton) &&
    (!search.type || truck.truckType === search.type) &&
    (!search.rotation || truck.truckRotation.includes(search.rotation)) &&
    (!search.rating || (truck.rating ?? 0) >= search.rating)
  );
}

/* Kept in cookies, so they are still there after the browser was closed. */

const DAY = 24 * 60 * 60;

export const COOKIES = {
  lastSearch: { name: "truck-search", maxAge: DAY },
  savedSearches: { name: "truck-saved-searches", maxAge: 30 * DAY },
  openCall: { name: "truck-open-call", maxAge: DAY / 2 },
} as const;

/** Browser only. An empty value removes the cookie. */
export function writeCookie(cookie: keyof typeof COOKIES, value: string) {
  const { name, maxAge } = COOKIES[cookie];
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; samesite=lax; max-age=${value ? maxAge : 0}`;
}

export function writeSavedSearches(searches: SavedSearch[]) {
  writeCookie("savedSearches", searches.map(searchKey).join("|"));
}

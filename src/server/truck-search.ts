import "server-only";

import { cookies } from "next/headers";
import { z } from "zod";

import { requireAdmin } from "@/lib/session";
import { truckFiltersSchema } from "@/lib/truck-schema";
import { COOKIES, searchKey, toSavedSearch, toUrl } from "@/lib/truck-search";

const parseSearch = (query: string) =>
  truckFiltersSchema.omit({ page: true }).parse(Object.fromEntries(new URLSearchParams(query)));

/** The searches kept for orders, and the address of the last search. */
export async function getSearchMemory() {
  await requireAdmin();
  const store = await cookies();
  return {
    savedSearches: (store.get(COOKIES.savedSearches.name)?.value ?? "")
      .split("|")
      .map((query) => toSavedSearch(parseSearch(query)))
      .filter(searchKey),
    lastUrl: toUrl(parseSearch(store.get(COOKIES.lastSearch.name)?.value ?? "")),
  };
}

const openCallSchema = z.object({
  truckId: z.uuid(),
  driverName: z.string().nullable(),
  phone: z.string().nullable().default(null),
  calledAt: z.number(),
});
export type OpenCall = z.infer<typeof openCallSchema>;

/** A call that was started, but not logged before the browser closed. */
export async function getOpenCall(): Promise<OpenCall | null> {
  await requireAdmin();
  try {
    const value = (await cookies()).get(COOKIES.openCall.name)?.value ?? "";
    return openCallSchema.parse(JSON.parse(value));
  } catch {
    return null;
  }
}

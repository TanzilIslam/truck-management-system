import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { EmptyList } from "@/components/empty-list";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { TruckFilterBar } from "@/components/trucks/truck-filters";
import { TruckList } from "@/components/trucks/truck-list";
import { Button } from "@/components/ui/button";
import { truckFiltersSchema } from "@/lib/truck-schema";
import { searchKey } from "@/lib/truck-search";
import { getSearchMemory } from "@/server/truck-search";
import { getTruckFilterOptions, getTrucks } from "@/server/trucks";

export const metadata: Metadata = { title: "Trucks" };

export default async function TrucksPage({ searchParams }: PageProps<"/trucks">) {
  const query = await searchParams;
  const { savedSearches, lastUrl } = await getSearchMemory();
  // Continue with the last search, also after the browser was closed.
  if (Object.keys(query).length === 0 && lastUrl !== "/trucks") redirect(lastUrl);

  const { page: requestedPage, ...filters } = truckFiltersSchema.parse(query);
  const [{ trucks, total, counts, location, page, pageCount }, options] = await Promise.all([
    getTrucks({ ...filters, page: requestedPage }),
    getTruckFilterOptions(),
  ]);

  return (
    <div className="space-y-4">
      {/* On phones the tabs show the count, and the button is beside the search. */}
      <div className="max-md:sr-only">
        <PageHeader title="Trucks" count={total}>
          <Button size="lg" className="max-md:hidden" asChild>
            <Link href="/trucks/new">Add truck</Link>
          </Button>
        </PageHeader>
      </div>

      {filters.chalan && (
        <div className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2 text-sm">
          <p>Choosing a truck for chalan #{filters.chalan}</p>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/chalans/${filters.chalan}/edit`}>Cancel</Link>
          </Button>
        </div>
      )}

      <TruckFilterBar filters={{ ...filters, location }} savedSearches={savedSearches} counts={counts} {...options} />

      {trucks.length > 0 ? (
        <TruckList
          trucks={trucks}
          chalanId={filters.chalan}
          savedSearches={savedSearches}
          currentKey={searchKey(filters)}
        />
      ) : (
        <EmptyList
          title="No trucks found"
          description="Try another tab or fewer filters."
        />
      )}

      <Pagination pathname="/trucks" query={{ ...query, location }} page={page} pageCount={pageCount} />
    </div>
  );
}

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
import { getClient } from "@/server/clients";
import { getSearchMemory } from "@/server/truck-search";
import { getTruckFilterOptions, getTrucks } from "@/server/trucks";

export const metadata: Metadata = { title: "Trucks" };

export default async function TrucksPage({ searchParams }: PageProps<"/trucks">) {
  const query = await searchParams;
  const { savedSearches, lastUrl } = await getSearchMemory();
  // Continue with the last search, also after the browser was closed.
  if (Object.keys(query).length === 0 && lastUrl !== "/trucks") redirect(lastUrl);

  const { page: requestedPage, ...filters } = truckFiltersSchema.parse(query);
  const [{ trucks, total, counts, location, page, pageCount }, options, client] = await Promise.all([
    getTrucks({ ...filters, page: requestedPage }),
    getTruckFilterOptions(),
    filters.client ? getClient(String(filters.client)) : null,
  ]);
  const choosingFor = filters.chalan
    ? { name: `chalan #${filters.chalan}`, cancelUrl: `/chalans/${filters.chalan}/edit` }
    : client && { name: client.clientName, cancelUrl: `/clients/${client.id}` };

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

      {choosingFor && (
        <div className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2 text-sm">
          <p className="min-w-0 break-words">Choosing a truck for {choosingFor.name}</p>
          <Button variant="outline" size="sm" asChild>
            <Link href={choosingFor.cancelUrl}>Cancel</Link>
          </Button>
        </div>
      )}

      <TruckFilterBar filters={{ ...filters, location }} savedSearches={savedSearches} counts={counts} {...options} />

      {trucks.length > 0 ? (
        <TruckList
          trucks={trucks}
          chalanId={filters.chalan}
          clientId={client?.id}
          savedSearches={savedSearches}
          current={filters}
          tab={filters.q ? undefined : location}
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

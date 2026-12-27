import type { Metadata } from "next";
import Link from "next/link";

import { EmptyList } from "@/components/empty-list";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { TruckFilterBar } from "@/components/trucks/truck-filters";
import { TruckList } from "@/components/trucks/truck-list";
import { Button } from "@/components/ui/button";
import { truckFiltersSchema } from "@/lib/truck-schema";
import { getTruckFilterOptions, getTrucks } from "@/server/trucks";

export const metadata: Metadata = { title: "Trucks" };

export default async function TrucksPage({ searchParams }: PageProps<"/trucks">) {
  const query = await searchParams;
  const { page: requestedPage, ...filters } = truckFiltersSchema.parse(query);
  const [{ trucks, total, page, pageCount }, options] = await Promise.all([
    getTrucks({ ...filters, page: requestedPage }),
    getTruckFilterOptions(),
  ]);

  return (
    <div className="space-y-4">
      <PageHeader title="Trucks" count={total}>
        <Button size="lg" asChild>
          <Link href="/trucks/new">Add truck</Link>
        </Button>
      </PageHeader>

      {filters.chalan && (
        <div className="flex items-center justify-between gap-3 rounded-lg bg-blue-100 px-4 py-2 text-blue-900 text-sm">
          <p>Choosing a truck for chalan #{filters.chalan}</p>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/chalans/${filters.chalan}/edit`}>Cancel</Link>
          </Button>
        </div>
      )}

      <TruckFilterBar filters={filters} {...options} />

      {trucks.length > 0 ? (
        <TruckList trucks={trucks} chalanId={filters.chalan} />
      ) : (
        <EmptyList
          title="No trucks found"
          description="Try clearing the filters, or add a new truck."
        />
      )}

      <Pagination pathname="/trucks" query={query} page={page} pageCount={pageCount} />
    </div>
  );
}

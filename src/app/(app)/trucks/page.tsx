import type { Metadata } from "next";
import Link from "next/link";

import { TruckFilterBar } from "@/components/trucks/truck-filters";
import { TruckList } from "@/components/trucks/truck-list";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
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

  const pageLink = (target: number) => ({
    pathname: "/trucks",
    query: { ...query, page: target },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">
          Trucks <span className="font-normal text-muted-foreground">({total})</span>
        </h1>
        <Button size="lg" asChild>
          <Link href="/trucks/new">Add truck</Link>
        </Button>
      </div>

      <TruckFilterBar filters={filters} {...options} />

      {trucks.length > 0 ? (
        <TruckList trucks={trucks} />
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>No trucks found</EmptyTitle>
            <EmptyDescription>Try clearing the filters, or add a new truck.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-4 text-sm">
          {page > 1 && (
            <Button variant="outline" asChild>
              <Link href={pageLink(page - 1)}>Previous</Link>
            </Button>
          )}
          <span>
            Page {page} of {pageCount}
          </span>
          {page < pageCount && (
            <Button variant="outline" asChild>
              <Link href={pageLink(page + 1)}>Next</Link>
            </Button>
          )}
        </nav>
      )}
    </div>
  );
}

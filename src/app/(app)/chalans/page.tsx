import type { Metadata } from "next";
import Link from "next/link";

import { ChalanFilterBar } from "@/components/chalans/chalan-filters";
import { ChalanList } from "@/components/chalans/chalan-list";
import { EmptyList } from "@/components/empty-list";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { chalanFiltersSchema } from "@/lib/chalan-schema";
import { getChalans } from "@/server/chalans";

export const metadata: Metadata = { title: "Chalans" };

export default async function ChalansPage({ searchParams }: PageProps<"/chalans">) {
  const query = await searchParams;
  const { page: requestedPage, ...filters } = chalanFiltersSchema.parse(query);
  const { rows, total, page, pageCount } = await getChalans({
    ...filters,
    page: requestedPage,
  });

  return (
    <div className="space-y-4">
      <PageHeader title="Chalans" count={total}>
        <Button size="lg" asChild>
          <Link href="/chalans/new">Add chalan</Link>
        </Button>
      </PageHeader>
      <ChalanFilterBar filters={filters} />
      {rows.length > 0 ? <ChalanList rows={rows} /> : <EmptyList title="No chalans found" />}
      <Pagination pathname="/chalans" query={query} page={page} pageCount={pageCount} />
    </div>
  );
}

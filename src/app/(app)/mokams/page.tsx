import type { Metadata } from "next";

import { EmptyList } from "@/components/empty-list";
import { MokamDialog } from "@/components/mokams/mokam-dialog";
import { MokamList } from "@/components/mokams/mokam-list";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getMokams } from "@/server/mokams";
import { getProducts } from "@/server/products";

export const metadata: Metadata = { title: "Mokams" };

export default async function MokamsPage() {
  const [mokams, products] = await Promise.all([getMokams(), getProducts()]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title="Mokams" count={mokams.length}>
        <MokamDialog products={products} trigger={<Button size="lg">Add mokam</Button>} />
      </PageHeader>
      {mokams.length > 0 ? (
        <MokamList mokams={mokams} products={products} />
      ) : (
        <EmptyList title="No mokams yet" />
      )}
    </div>
  );
}

import type { Metadata } from "next";

import { EmptyList } from "@/components/empty-list";
import { PageHeader } from "@/components/page-header";
import { ProductDialog } from "@/components/products/product-dialog";
import { ProductList } from "@/components/products/product-list";
import { Button } from "@/components/ui/button";
import { getProducts } from "@/server/products";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <PageHeader title="Products" count={products.length}>
        <ProductDialog trigger={<Button size="lg">Add product</Button>} />
      </PageHeader>
      {products.length > 0 ? (
        <ProductList products={products} />
      ) : (
        <EmptyList title="No products yet" />
      )}
    </div>
  );
}

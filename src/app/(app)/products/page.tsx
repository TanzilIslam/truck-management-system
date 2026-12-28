import type { Metadata } from "next";

import { ProductList } from "@/components/products/product-list";
import { getProducts } from "@/server/products";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <ProductList products={await getProducts()} />
    </div>
  );
}

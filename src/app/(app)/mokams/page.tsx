import type { Metadata } from "next";

import { MokamList } from "@/components/mokams/mokam-list";
import { getMokams } from "@/server/mokams";
import { getProducts } from "@/server/products";

export const metadata: Metadata = { title: "Mokams" };

export default async function MokamsPage() {
  const [mokams, products] = await Promise.all([getMokams(), getProducts()]);

  return (
    <div className="mx-auto max-w-3xl">
      <MokamList mokams={mokams} products={products} />
    </div>
  );
}

import "server-only";

import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { chalans, products } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

export async function getProducts() {
  await requireAdmin();
  return db
    .select({
      id: products.id,
      productName: products.productName,
      chalanCount: db.$count(chalans, eq(chalans.productId, products.id)),
    })
    .from(products)
    .orderBy(asc(products.productName));
}

export type ProductItem = Awaited<ReturnType<typeof getProducts>>[number];

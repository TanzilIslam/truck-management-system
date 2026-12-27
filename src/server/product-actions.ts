"use server";

import { eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { mokams, products } from "@/db/schema";
import { requiredText, type SaveResult } from "@/lib/form-schema";
import { requireAdmin } from "@/lib/session";

const idSchema = z.int();
const productSchema = z.object({ productName: requiredText("Enter a product name") });

export async function saveProduct(
  id: number | null,
  formData: FormData,
): Promise<SaveResult> {
  await requireAdmin();
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };

  if (id === null) {
    await db.insert(products).values(parsed.data);
  } else {
    await db.update(products).set(parsed.data).where(eq(products.id, idSchema.parse(id)));
  }
  refresh();
  return { errors: null };
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  const productId = idSchema.parse(id);
  await db.transaction(async (tx) => {
    await tx
      .update(mokams)
      .set({ productIds: sql`array_remove(${mokams.productIds}, ${productId}::bigint)` })
      .where(sql`${productId}::bigint = any(${mokams.productIds})`);
    await tx.delete(products).where(eq(products.id, productId));
  });
  refresh();
}

"use server";

import { eq, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { clients, mokams } from "@/db/schema";
import {
  optionalDivision,
  optionalText,
  requiredText,
  type SaveResult,
} from "@/lib/form-schema";
import { requireAdmin } from "@/lib/session";

const idSchema = z.uuid();
const mokamSchema = z.object({
  name: requiredText("Enter a mokam name"),
  phone: optionalText(50),
  division: optionalDivision,
  district: optionalText(),
  address: optionalText(500),
  productIds: z.array(z.coerce.number().int()),
});

export async function saveMokam(
  id: string | null,
  formData: FormData,
): Promise<SaveResult> {
  await requireAdmin();
  const parsed = mokamSchema.safeParse({
    ...Object.fromEntries(formData),
    productIds: formData.getAll("productIds"),
  });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };

  if (id === null) {
    await db.insert(mokams).values(parsed.data);
  } else {
    await db.update(mokams).set(parsed.data).where(eq(mokams.id, idSchema.parse(id)));
  }
  refresh();
  return { errors: null };
}

export async function deleteMokam(id: string) {
  await requireAdmin();
  const mokamId = idSchema.parse(id);
  await db.transaction(async (tx) => {
    await tx
      .update(clients)
      .set({ mokamIds: sql`array_remove(${clients.mokamIds}, ${mokamId}::uuid)` })
      .where(sql`${mokamId}::uuid = any(${clients.mokamIds})`);
    await tx.delete(mokams).where(eq(mokams.id, mokamId));
  });
  refresh();
}

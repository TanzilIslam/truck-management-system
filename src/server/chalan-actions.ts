"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { chalans } from "@/db/schema";
import { chalanSchema, statusSchema } from "@/lib/chalan-schema";
import type { FieldErrors } from "@/lib/form-schema";
import type { CHALAN_STATUSES } from "@/lib/options";
import { requireAdmin } from "@/lib/session";

const idSchema = z.int();

export type SaveChalanResult =
  | { ok: true; id: number }
  | { ok: false; errors: FieldErrors };

export async function saveChalan(
  id: number | null,
  formData: FormData,
): Promise<SaveChalanResult> {
  await requireAdmin();
  const parsed = chalanSchema.safeParse({
    ...Object.fromEntries(formData),
    isDraft: formData.has("isDraft"),
  });
  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  }

  // The status is only set here for new chalans. Later it changes on its own.
  const [saved] =
    id === null
      ? await db
          .insert(chalans)
          .values({ ...parsed.data, status: "Pending" })
          .returning({ id: chalans.id })
      : await db
          .update(chalans)
          .set(parsed.data)
          .where(eq(chalans.id, idSchema.parse(id)))
          .returning({ id: chalans.id });
  if (!saved) throw new Error("Chalan not found");
  return { ok: true, id: saved.id };
}

export async function setChalanStatus(
  id: number,
  status: (typeof CHALAN_STATUSES)[number],
) {
  await requireAdmin();
  await db
    .update(chalans)
    .set({ status: statusSchema.parse(status) })
    .where(eq(chalans.id, idSchema.parse(id)));
  refresh();
}

/** Does not refresh, because the page may belong to the deleted chalan. */
export async function deleteChalan(id: number) {
  await requireAdmin();
  await db.delete(chalans).where(eq(chalans.id, idSchema.parse(id)));
}

"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { clients } from "@/db/schema";
import { optionalText, requiredText, type SaveResult } from "@/lib/form-schema";
import { DIVISIONS } from "@/lib/geo";
import { requireAdmin } from "@/lib/session";

const idSchema = z.int();
const clientSchema = z.object({
  clientName: requiredText("Enter a client name"),
  clientPhoneNumber: optionalText(50),
  clientAddress: optionalText(500),
  rotation: z.array(z.enum(DIVISIONS)),
  mokamIds: z.array(z.uuid()),
});

export async function saveClient(
  id: number | null,
  formData: FormData,
): Promise<SaveResult> {
  await requireAdmin();
  const parsed = clientSchema.safeParse({
    ...Object.fromEntries(formData),
    rotation: formData.getAll("rotation"),
    mokamIds: formData.getAll("mokamIds"),
  });
  if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };

  if (id === null) {
    await db.insert(clients).values(parsed.data);
  } else {
    await db.update(clients).set(parsed.data).where(eq(clients.id, idSchema.parse(id)));
  }
  refresh();
  return { errors: null };
}

/** Does not refresh, because the page may belong to the deleted client. */
export async function deleteClient(id: number) {
  await requireAdmin();
  await db.delete(clients).where(eq(clients.id, idSchema.parse(id)));
}

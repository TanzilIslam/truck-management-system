"use server";

import { randomUUID } from "node:crypto";

import { del, put } from "@vercel/blob";
import { and, eq, lt, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { truckCalls, trucks } from "@/db/schema";
import type { FieldErrors } from "@/lib/form-schema";
import { MAX_PHOTO_BYTES, MAX_PHOTOS } from "@/lib/options";
import { requireAdmin } from "@/lib/session";
import { callSchema, truckSchema } from "@/lib/truck-schema";
import { getTruckCalls } from "@/server/trucks";

const idSchema = z.uuid();

function isUniqueViolation(error: unknown) {
  const cause = error instanceof Error ? error.cause : null;
  return (cause as { code?: string } | null)?.code === "23505";
}

export type SaveTruckResult =
  | { ok: true; id: string }
  | { ok: false; errors: FieldErrors };

/** Creates a truck, or updates it when an id is given. Never touches photos. */
export async function saveTruck(
  id: string | null,
  formData: FormData,
): Promise<SaveTruckResult> {
  await requireAdmin();

  const parsed = truckSchema.safeParse({
    ...Object.fromEntries(formData),
    truckRotation: formData.getAll("truckRotation"),
    isActive: formData.has("isActive"),
  });
  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    const [saved] = id
      ? await db
          .update(trucks)
          .set(parsed.data)
          .where(eq(trucks.id, idSchema.parse(id)))
          .returning({ id: trucks.id })
      : await db.insert(trucks).values(parsed.data).returning({ id: trucks.id });
    if (!saved) throw new Error("Truck not found");
    return { ok: true, id: saved.id };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        ok: false,
        errors: { truckNumber: ["Another truck already has this number"] },
      };
    }
    throw error;
  }
}

export async function deleteTruck(id: string) {
  await requireAdmin();
  const [deleted] = await db
    .delete(trucks)
    .where(eq(trucks.id, idSchema.parse(id)))
    .returning({
      images: trucks.truckImages,
      documents: trucks.truckDocumentImages,
    });
  if (deleted) await deleteFiles([...deleted.images, ...deleted.documents]);
}

/* ---------- Calls ---------- */

/** For the popup in the truck list. */
export async function getCalls(truckId: string) {
  await requireAdmin();
  const { calls } = await getTruckCalls(idSchema.parse(truckId));
  return calls;
}

export async function logCall(truckId: string, formData: FormData) {
  await requireAdmin();
  const parsed = callSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }
  await db
    .insert(truckCalls)
    .values({ truckId: idSchema.parse(truckId), ...parsed.data });
  refresh();
  return { error: null };
}

export async function deleteCall(id: number) {
  await requireAdmin();
  await db.delete(truckCalls).where(eq(truckCalls.id, z.int().parse(id)));
  refresh();
}

/* ---------- Photos and documents ---------- */

const FILE_COLUMNS = {
  image: trucks.truckImages,
  document: trucks.truckDocumentImages,
} as const;
const FILE_KEYS = {
  image: "truckImages",
  document: "truckDocumentImages",
} as const;

const kindSchema = z.enum(["image", "document"]);
export type TruckFileKind = z.infer<typeof kindSchema>;

const FULL = `Only ${MAX_PHOTOS} are allowed. Delete one first.`;

/** Looks at the first bytes, because the type a browser sends can be wrong. */
function photoType(bytes: Buffer) {
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") {
    return { extension: "webp", contentType: "image/webp" };
  }
  if (bytes.toString("hex", 0, 3) === "ffd8ff") {
    return { extension: "jpg", contentType: "image/jpeg" };
  }
  return null;
}

/** The database is already updated, so a leftover file is only logged. */
async function deleteFiles(pathnames: string[]) {
  if (pathnames.length === 0) return;
  try {
    await del(pathnames);
  } catch (error) {
    console.error("Could not delete files from storage", pathnames, error);
  }
}

/** Uploads one WebP or JPEG (the browser converts photos first) and links it. */
export async function addTruckFile(
  truckId: string,
  kind: TruckFileKind,
  formData: FormData,
) {
  await requireAdmin();
  const id = idSchema.parse(truckId);
  const column = FILE_COLUMNS[kindSchema.parse(kind)];

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_PHOTO_BYTES) {
    return { error: "The photo is too large" };
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = photoType(bytes);
  if (!type) return { error: "Only photos can be uploaded" };

  const [truck] = await db.select({ files: column }).from(trucks).where(eq(trucks.id, id));
  if (!truck) return { error: "This truck no longer exists" };
  if (truck.files.length >= MAX_PHOTOS) return { error: FULL };

  const pathname = `trucks/${id}/${kind}-${randomUUID()}.${type.extension}`;
  try {
    await put(pathname, bytes, { access: "private", contentType: type.contentType });
  } catch (error) {
    console.error("Upload failed", error);
    return { error: "Could not upload the photo. Please try again." };
  }

  const updated = await db
    .update(trucks)
    .set({ [FILE_KEYS[kind]]: sql`array_append(${column}, ${pathname})` })
    // Counted again, as another phone may have added one during the upload.
    .where(and(eq(trucks.id, id), lt(sql`cardinality(${column})`, MAX_PHOTOS)))
    .returning({ id: trucks.id });
  if (updated.length === 0) {
    await deleteFiles([pathname]);
    return { error: FULL };
  }
  refresh();
  return { error: null };
}

export async function removeTruckFile(
  truckId: string,
  kind: TruckFileKind,
  pathname: string,
) {
  await requireAdmin();
  const id = idSchema.parse(truckId);
  const column = FILE_COLUMNS[kindSchema.parse(kind)];
  const path = z.string().parse(pathname);

  const updated = await db
    .update(trucks)
    .set({ [FILE_KEYS[kind]]: sql`array_remove(${column}, ${path})` })
    .where(sql`${trucks.id} = ${id} and ${path} = any(${column})`)
    .returning({ id: trucks.id });
  if (updated.length > 0) await deleteFiles([path]);
  refresh();
}

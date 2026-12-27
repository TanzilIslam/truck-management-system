import "server-only";

import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { chalans, clients } from "@/db/schema";
import { requireAdmin } from "@/lib/session";

const clientColumns = {
  id: clients.id,
  clientName: clients.clientName,
  clientPhoneNumber: clients.clientPhoneNumber,
  clientAddress: clients.clientAddress,
  rotation: clients.rotation,
  mokamIds: clients.mokamIds,
  chalanCount: db.$count(chalans, eq(chalans.clientId, clients.id)),
};

/** Clients with the most chalans come first. */
export async function getClients() {
  await requireAdmin();
  return db
    .select(clientColumns)
    .from(clients)
    .orderBy(desc(clientColumns.chalanCount), asc(clients.clientName));
}

export type ClientItem = Awaited<ReturnType<typeof getClients>>[number];

export async function getClient(id: string) {
  await requireAdmin();
  const parsed = z.coerce.number().int().positive().safeParse(id);
  if (!parsed.success) return null;

  const [client] = await db
    .select(clientColumns)
    .from(clients)
    .where(eq(clients.id, parsed.data));
  return client ?? null;
}

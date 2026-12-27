import "server-only";

import { asc, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { chalans, clients, products, trucks } from "@/db/schema";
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

export async function getClientChalans(clientId: number) {
  await requireAdmin();
  return db
    .select({
      id: chalans.id,
      date: chalans.date,
      status: chalans.status,
      isDraft: chalans.isDraft,
      receiverName: chalans.receiverName,
      destination: chalans.destination,
      destinationDetails: chalans.destinationDetails,
      quantity: chalans.quantity,
      chargeAmount: chalans.chargeAmount,
      dueAmount: chalans.dueAmount,
      productName: products.productName,
      truck: {
        id: trucks.id,
        truckNumber: trucks.truckNumber,
        driverName: trucks.driverName,
        driverPhoneNumber: trucks.driverPhoneNumber,
        ownerName: trucks.ownerName,
        ownerPhoneNumber: trucks.ownerPhoneNumber,
      },
    })
    .from(chalans)
    .leftJoin(products, eq(products.id, chalans.productId))
    .leftJoin(trucks, eq(trucks.id, chalans.truckId))
    .where(eq(chalans.clientId, clientId))
    .orderBy(sql`${chalans.date} desc nulls last`, desc(chalans.id));
}

import "server-only";

import { and, desc, eq, gte, isNull, lte, ne, sql, type SQL } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { chalans, clients, products, trucks } from "@/db/schema";
import type { ChalanFilters } from "@/lib/chalan-schema";
import { requireAdmin } from "@/lib/session";

const PAGE_SIZE = 50;

/** Newest first. Chalans without a date are placed by the day they were added. */
const newestFirst = [
  sql`coalesce(${chalans.date}, (${chalans.createdAt} at time zone 'Asia/Dhaka')::date) desc`,
  desc(chalans.id),
];

function selectChalans() {
  return db
    .select({
      chalan: chalans,
      client: {
        id: clients.id,
        clientName: clients.clientName,
        clientPhoneNumber: clients.clientPhoneNumber,
        clientAddress: clients.clientAddress,
      },
      productName: products.productName,
      truck: {
        id: trucks.id,
        truckNumber: trucks.truckNumber,
        truckSize: trucks.truckSize,
        truckLoadCapacity: trucks.truckLoadCapacity,
        truckType: trucks.truckType,
        driverName: trucks.driverName,
        driverPhoneNumber: trucks.driverPhoneNumber,
        ownerName: trucks.ownerName,
        ownerPhoneNumber: trucks.ownerPhoneNumber,
      },
    })
    .from(chalans)
    .leftJoin(clients, eq(clients.id, chalans.clientId))
    .leftJoin(products, eq(products.id, chalans.productId))
    .leftJoin(trucks, eq(trucks.id, chalans.truckId));
}

function buildWhere({ from, to, status }: ChalanFilters) {
  const where: SQL[] = [];
  if (from) where.push(gte(chalans.date, from));
  if (to) where.push(lte(chalans.date, to));
  if (status === "draft") {
    where.push(eq(chalans.isDraft, true));
  } else if (status !== "all") {
    where.push(eq(chalans.isDraft, false));
    where.push(status === "none" ? isNull(chalans.status) : eq(chalans.status, status));
  }
  return and(...where);
}

export async function getChalans(filters: ChalanFilters) {
  await requireAdmin();
  const where = buildWhere(filters);
  const total = await db.$count(chalans, where);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);

  const rows = await selectChalans()
    .where(where)
    .orderBy(...newestFirst)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);
  return { total, page, pageCount, rows };
}

export type ChalanRow = Awaited<ReturnType<typeof getChalans>>["rows"][number];

export async function getChalan(id: string) {
  await requireAdmin();
  const parsed = z.coerce.number().int().positive().safeParse(id);
  if (!parsed.success) return null;
  const [row] = await selectChalans().where(eq(chalans.id, parsed.data));
  return row ?? null;
}

export async function getChalansOf(owner: { clientId: number } | { truckId: string }) {
  await requireAdmin();
  return selectChalans()
    .where(
      "clientId" in owner
        ? eq(chalans.clientId, owner.clientId)
        : eq(chalans.truckId, owner.truckId),
    )
    .orderBy(...newestFirst);
}

/** Days this truck is already on another chalan, to warn about double booking. */
export async function getBookedDates(truckId: string, exceptChalanId?: number) {
  await requireAdmin();
  const rows = await db
    .selectDistinct({ date: chalans.date })
    .from(chalans)
    .where(
      and(
        eq(chalans.truckId, truckId),
        eq(chalans.isDraft, false),
        sql`${chalans.date} is not null`,
        sql`coalesce(${chalans.status}, '') not in ('Cancelled', 'Failed')`,
        exceptChalanId ? ne(chalans.id, exceptChalanId) : undefined,
      ),
    );
  return rows.map((row) => row.date!);
}

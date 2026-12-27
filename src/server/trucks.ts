import "server-only";

import {
  and,
  arrayContains,
  asc,
  desc,
  eq,
  gte,
  isNotNull,
  sql,
  type SQL,
} from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { truckCalls, trucks } from "@/db/schema";
import { getCallStatus, NEAR_DIVISION, RECENT_CALL_DAYS } from "@/lib/call-status";
import { requireAdmin } from "@/lib/session";
import type { TruckFilters } from "@/lib/truck-schema";

const PAGE_SIZE = 50;

const searchText = sql`concat_ws(' ',
  ${trucks.truckNumber}, ${trucks.specialIdentity},
  ${trucks.driverName}, ${trucks.driverPhoneNumber}, ${trucks.driverAddressDistrict},
  ${trucks.ownerName}, ${trucks.ownerPhoneNumber})`;

/** Every word must appear somewhere in the truck, driver or owner details. */
function matchesSearch(query: string) {
  return query
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const pattern = `%${word.replace(/[\\%_]/g, "\\$&")}%`;
      return sql`${searchText} ilike ${pattern}`;
    });
}

function buildWhere(filters: TruckFilters) {
  const where: (SQL | undefined)[] = [];
  if (filters.status !== "all") {
    where.push(eq(trucks.isActive, filters.status === "active"));
  }
  if (filters.q) where.push(...matchesSearch(filters.q));
  if (filters.size) where.push(eq(trucks.truckSize, filters.size));
  if (filters.ton) where.push(eq(trucks.truckLoadCapacity, filters.ton));
  if (filters.type) where.push(eq(trucks.truckType, filters.type));
  if (filters.rating) where.push(gte(trucks.rating, filters.rating));
  if (filters.rotation) {
    where.push(arrayContains(trucks.truckRotation, [filters.rotation]));
  }
  return and(...where);
}

export async function getTrucks(filters: TruckFilters) {
  await requireAdmin();

  const where = buildWhere(filters);
  const lastCall = db
    .select()
    .from(truckCalls)
    .where(eq(truckCalls.truckId, trucks.id))
    .orderBy(desc(truckCalls.calledAt), desc(truckCalls.id))
    .limit(1)
    .as("last_call");

  // The rules of getCallStatus() in SQL: good, then unknown, then skip. Among
  // the good ones, drivers who just said they are near come first.
  const callStatusOrder = sql<number>`case
    when ${lastCall.calledAt} is null
      or (now() at time zone 'Asia/Dhaka')::date
        - (${lastCall.calledAt} at time zone 'Asia/Dhaka')::date > ${RECENT_CALL_DAYS} then 1
    when ${lastCall.division} = ${NEAR_DIVISION} then 0
    when ${lastCall.division} is null then 2
    else 3 end`;
  const isAway = sql`${callStatusOrder} = 3`;

  const [counts] = await db
    .select({
      all: sql<number>`count(*)::int`,
      away: sql<number>`(count(*) filter (where ${isAway}))::int`,
    })
    .from(trucks)
    .leftJoinLateral(lastCall, sql`true`)
    .where(where);

  // A search for one truck must find it, wherever it is.
  const hideAway = filters.away === "hide" && !filters.q;
  const hiddenCount = hideAway ? counts.away : 0;
  const total = counts.all - hiddenCount;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);

  const bestRating = sql`${trucks.rating} desc nulls last`;
  const orderBy = {
    newest: [],
    call: [callStatusOrder, bestRating],
    rating: [bestRating],
  }[filters.sort];

  const rows = await db
    .select({
      id: trucks.id,
      isActive: trucks.isActive,
      rating: trucks.rating,
      truckNumber: trucks.truckNumber,
      truckSize: trucks.truckSize,
      truckLoadCapacity: trucks.truckLoadCapacity,
      truckType: trucks.truckType,
      truckRotation: trucks.truckRotation,
      driverName: trucks.driverName,
      driverPhoneNumber: trucks.driverPhoneNumber,
      driverAddressDistrict: trucks.driverAddressDistrict,
      ownerName: trucks.ownerName,
      ownerPhoneNumber: trucks.ownerPhoneNumber,
      lastCall: {
        calledAt: lastCall.calledAt,
        division: lastCall.division,
        district: lastCall.district,
        area: lastCall.area,
        note: lastCall.note,
      },
    })
    .from(trucks)
    .leftJoinLateral(lastCall, sql`true`)
    .where(hideAway ? and(where, sql`not ${isAway}`) : where)
    .orderBy(...orderBy, desc(trucks.createdAt), asc(trucks.id))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return {
    total,
    awayCount: counts.away,
    hiddenCount,
    page,
    pageCount,
    trucks: rows.map((row) => ({
      ...row,
      callStatus: getCallStatus(row.lastCall),
    })),
  };
}

export type TruckListItem = Awaited<ReturnType<typeof getTrucks>>["trucks"][number];

/** Sizes and tons that exist in the data, for the filter menus. */
export async function getTruckFilterOptions() {
  await requireAdmin();
  const [sizes, tons] = await Promise.all([
    db
      .selectDistinct({ value: trucks.truckSize })
      .from(trucks)
      .where(isNotNull(trucks.truckSize))
      .orderBy(asc(trucks.truckSize)),
    db
      .selectDistinct({ value: trucks.truckLoadCapacity })
      .from(trucks)
      .where(isNotNull(trucks.truckLoadCapacity))
      .orderBy(asc(trucks.truckLoadCapacity)),
  ]);
  return {
    sizes: sizes.map((row) => row.value!),
    tons: tons.map((row) => row.value!),
  };
}

export async function getTruck(id: string) {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return null;

  const [truck] = await db.select().from(trucks).where(eq(trucks.id, id));
  return truck ?? null;
}

export async function getTruckCalls(truckId: string) {
  await requireAdmin();
  const calls = await db
    .select()
    .from(truckCalls)
    .where(eq(truckCalls.truckId, truckId))
    .orderBy(desc(truckCalls.calledAt), desc(truckCalls.id));
  return { calls, callStatus: getCallStatus(calls[0] ?? null) };
}

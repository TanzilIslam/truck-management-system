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
import { chalans, truckCalls, trucks } from "@/db/schema";
import {
  AWAY_DAYS,
  getCallStatus,
  HOME,
  LOCATION_FILTERS,
  NEAR_DAYS,
  type CallStatus,
  type LocationFilter,
} from "@/lib/call-status";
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
  if (filters.documents) where.push(sql`cardinality(${trucks.truckDocumentImages}) > 0`);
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

  // The rules of getCallStatus() in SQL.
  const today = sql`(now() at time zone 'Asia/Dhaka')::date`;
  const daysSinceCall = sql`(${today} - (${lastCall.calledAt} at time zone 'Asia/Dhaka')::date)`;
  const callStatus = sql<CallStatus>`case
    when ${lastCall.calledAt} is null then 'good'
    when ${today} - ${lastCall.arrivesOn} <= ${NEAR_DAYS} then 'coming'
    when ${lastCall.district} = ${HOME.district}
      then case when ${daysSinceCall} <= ${NEAR_DAYS} then 'near' else 'good' end
    when ${lastCall.division} is null
      then case when ${daysSinceCall} <= 0 then 'unknown' else 'good' end
    when ${daysSinceCall} <= ${AWAY_DAYS} then 'skip'
    else 'good' end`;
  const inLocation: Record<LocationFilter, SQL> = {
    in: sql`${callStatus} = 'near'`,
    coming: sql`${callStatus} = 'coming'`,
    call: sql`${callStatus} = 'good'`,
    wait: sql`${callStatus} in ('unknown', 'skip')`,
  };
  const countIn = (location: LocationFilter) =>
    sql<number>`(count(*) filter (where ${inLocation[location]}))::int`;

  const [counts] = await db
    .select({
      in: countIn("in"),
      coming: countIn("coming"),
      call: countIn("call"),
      wait: countIn("wait"),
    })
    .from(trucks)
    .leftJoinLateral(lastCall, sql`true`)
    .where(where);

  const location =
    filters.location ?? LOCATION_FILTERS.find((name) => counts[name] > 0) ?? "call";
  // A search for one truck must find it, wherever it is.
  const everywhere = Boolean(filters.q);
  const total = everywhere
    ? counts.in + counts.coming + counts.call + counts.wait
    : counts[location];
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);

  const trips = sql`(select count(*) from ${chalans}
    where ${chalans.truckId} = ${trucks.id} and ${chalans.status} = 'Success' and not ${chalans.isDraft})`;
  const longestNotCalled = sql`${lastCall.calledAt} asc nulls first`;
  const orderBy = {
    newest: [],
    call: [
      sql`array_position(array['near', 'coming', 'good', 'unknown', 'skip'], ${callStatus})`,
      sql`case when ${callStatus} = 'coming' then ${lastCall.arrivesOn} end`,
      sql`${trucks.rating} desc nulls last`,
      longestNotCalled,
    ],
    oldest: [longestNotCalled],
    latest: [sql`${lastCall.calledAt} desc nulls last`],
    trips: [sql`${trips} desc`],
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
        arrivesOn: lastCall.arrivesOn,
        note: lastCall.note,
      },
    })
    .from(trucks)
    .leftJoinLateral(lastCall, sql`true`)
    .where(everywhere ? where : and(where, inLocation[location]))
    .orderBy(...orderBy, desc(trucks.createdAt), asc(trucks.id))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return {
    total,
    counts,
    location,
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

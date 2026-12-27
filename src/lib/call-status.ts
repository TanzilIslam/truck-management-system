import { daysAgo, daysUntil } from "@/lib/dates";
import type { Division } from "@/lib/geo";

/** A driver's location counts as known for this many days after the call. */
export const RECENT_CALL_DAYS = 2;

/** All loads start from Bhola, so trucks in this division count as near. */
export const NEAR_DIVISION: Division = "Barishal";

/**
 * near: just said to be in or near Bhola
 * coming: away, but said when they will be in Bhola
 * good: not called lately, so worth a call
 * unknown: just called, but did not say where they are
 * skip: just said to be somewhere else
 */
export type CallStatus = "near" | "coming" | "good" | "unknown" | "skip";

/** callStatus in src/server/trucks.ts has these same rules in SQL. */
export function getCallStatus(
  lastCall: { calledAt: Date; division: string | null; arrivesOn: string | null } | null,
  now = new Date(),
): CallStatus {
  if (!lastCall) return "good";
  // Counts until shortly after the day, because drivers can be late.
  if (lastCall.arrivesOn && -daysUntil(lastCall.arrivesOn, now) <= RECENT_CALL_DAYS) {
    return "coming";
  }
  if (daysAgo(lastCall.calledAt, now) > RECENT_CALL_DAYS) return "good";
  if (!lastCall.division) return "unknown";
  return lastCall.division === NEAR_DIVISION ? "near" : "skip";
}

/** Where the truck is. "call" leaves out drivers who are away. */
export const LOCATION_FILTERS = ["call", "near", "coming", "away", "all"] as const;
export type LocationFilter = (typeof LOCATION_FILTERS)[number];

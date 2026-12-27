import { daysAgo } from "@/lib/dates";
import type { Division } from "@/lib/geo";

/** A driver called within this many days should not be called again needlessly. */
export const RECENT_CALL_DAYS = 2;

/** All loads start from Bhola, so trucks in this division count as near. */
export const NEAR_DIVISION: Division = "Barishal";

export type CallStatus = "good" | "skip" | "unknown";

/** callStatusOrder in src/server/trucks.ts sorts by these same rules. */
export function getCallStatus(
  lastCall: { calledAt: Date; division: string | null } | null,
  now = new Date(),
): CallStatus {
  if (!lastCall || daysAgo(lastCall.calledAt, now) > RECENT_CALL_DAYS) {
    return "good";
  }
  if (!lastCall.division) return "unknown";
  return lastCall.division === NEAR_DIVISION ? "good" : "skip";
}

import { daysAgo, daysUntil } from "@/lib/dates";

/**
 * All loads start from Bhola. It is an island, so a truck in any other
 * district still has to cross the water, even from the same division.
 */
export const HOME = { division: "Barishal", district: "Bhola" } as const;

/** "In Bhola" and a passed arrival date count for this many more days. */
export const NEAR_DAYS = 2;

/** Drivers who are elsewhere can't be back sooner, and calls disturb them. */
export const AWAY_DAYS = 2;

/**
 * near: just said to be in Bhola
 * coming: away, but said when they will be in Bhola
 * good: worth a call
 * unknown: called today, but did not answer or say where they are
 * skip: just said to be somewhere else
 */
export type CallStatus = "near" | "coming" | "good" | "unknown" | "skip";

type Call = {
  calledAt: Date;
  division: string | null;
  district: string | null;
  arrivesOn: string | null;
};

/** callStatus in src/server/trucks.ts has these same rules in SQL. */
export function getCallStatus(lastCall: Call | null, now = new Date()): CallStatus {
  if (!lastCall) return "good";
  if (lastCall.arrivesOn && -daysUntil(lastCall.arrivesOn, now) <= NEAR_DAYS) return "coming";

  const days = daysAgo(lastCall.calledAt, now);
  if (lastCall.district === HOME.district) return days <= NEAR_DAYS ? "near" : "good";
  if (!lastCall.division) return days === 0 ? "unknown" : "good";
  return days <= AWAY_DAYS ? "skip" : "good";
}

/** True when a call now would only disturb the driver. */
export function shouldWait(status: CallStatus, lastCall: Call | null) {
  if (status === "coming") return !!lastCall?.arrivesOn && daysUntil(lastCall.arrivesOn) > 0;
  return status === "skip" || status === "unknown";
}

/** The tabs of the trucks page, best leads first. Every truck is in one of them. */
export const LOCATION_FILTERS = ["in", "coming", "call", "wait"] as const;
export type LocationFilter = (typeof LOCATION_FILTERS)[number];

export const LOCATION_LABELS: Record<LocationFilter, string> = {
  in: "In",
  coming: "Coming",
  call: "Can call",
  wait: "Not now",
};

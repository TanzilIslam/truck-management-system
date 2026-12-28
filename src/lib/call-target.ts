import { shouldWait, type CallStatus } from "@/lib/call-status";
import { formatDay, formatDaysAgo } from "@/lib/dates";
import { formatPlace } from "@/lib/place";

type LastCall = {
  calledAt: Date;
  division: string | null;
  district: string | null;
  area: string | null;
  arrivesOn: string | null;
  note: string | null;
};

/** What the call popup needs to know about a truck. */
export type CallTarget = {
  truckId: string;
  driverName: string | null;
  /** Asked before calling, when a call would only disturb the driver. */
  warning: string | null;
};

/** What the driver said last time, to decide if another call is needed. */
function describeCall(call: LastCall) {
  const place = formatPlace(call);
  return [
    `Last call: ${formatDaysAgo(call.calledAt)}.`,
    place ? `Location: ${place}.` : "No location given.",
    call.arrivesOn && `Coming to Bhola on ${formatDay(call.arrivesOn)}.`,
    call.note && `Note: ${call.note}`,
  ]
    .filter(Boolean)
    .join(" ");
}

export function getCallTarget(
  truck: { id: string; driverName: string | null },
  callStatus: CallStatus,
  lastCall: LastCall | null,
): CallTarget {
  return {
    truckId: truck.id,
    driverName: truck.driverName,
    warning: lastCall && shouldWait(callStatus, lastCall) ? describeCall(lastCall) : null,
  };
}

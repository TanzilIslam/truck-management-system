import { FilePlusIcon } from "lucide-react";
import Link from "next/link";

import { LogCallDialog } from "@/components/trucks/log-call-dialog";
import { Button } from "@/components/ui/button";
import { shouldWait, type CallStatus } from "@/lib/call-status";
import { formatDay, formatDaysAgo } from "@/lib/dates";
import { formatPlace } from "@/lib/place";

type Call = {
  calledAt: Date;
  division: string | null;
  district: string | null;
  area: string | null;
  arrivesOn: string | null;
  note: string | null;
};

/** What the driver said last time, to decide if another call is needed. */
function describeCall(call: Call) {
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

/** The main things to do with a truck: call, log the call, make a chalan. */
export function TruckActions({
  truck,
  callStatus,
  lastCall,
  fits,
  chalanId,
}: {
  truck: {
    id: string;
    driverName: string | null;
    driverPhoneNumber: string | null;
    ownerPhoneNumber: string | null;
  };
  callStatus: CallStatus;
  lastCall: Call | null;
  /** The saved searches that this truck fits, to ask about in one call. */
  fits: string[];
  /** Set while choosing a truck for this chalan. */
  chalanId?: number;
}) {
  const wait = shouldWait(callStatus, lastCall);

  return (
    <div className="relative z-10 flex gap-2 max-md:*:flex-auto md:gap-1">
      <LogCallDialog
        truckId={truck.id}
        driverName={truck.driverName}
        phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber}
        fits={fits}
        warning={wait && lastCall ? describeCall(lastCall) : null}
        callFirst={!wait && !chalanId}
      />
      {chalanId ? (
        <Button asChild>
          <Link href={`/chalans/${chalanId}/edit?truck=${truck.id}`}>
            <FilePlusIcon />
            Use truck
          </Link>
        </Button>
      ) : (
        <Button variant="outline" asChild>
          <Link href={`/chalans/new?truck=${truck.id}`}>
            <FilePlusIcon />
            Chalan
          </Link>
        </Button>
      )}
    </div>
  );
}

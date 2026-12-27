import { FilePlusIcon } from "lucide-react";
import Link from "next/link";

import { LogCallDialog } from "@/components/trucks/log-call-dialog";
import { Button } from "@/components/ui/button";
import type { CallStatus } from "@/lib/call-status";

/** The main things to do with a truck: call, log the call, make a chalan. */
export function TruckActions({
  truck,
  callStatus,
  chalanId,
}: {
  truck: {
    id: string;
    driverName: string | null;
    driverPhoneNumber: string | null;
    ownerPhoneNumber: string | null;
  };
  callStatus: CallStatus;
  /** Set while choosing a truck for this chalan. */
  chalanId?: number;
}) {
  return (
    <div className="relative z-10 flex gap-2 max-md:*:flex-auto md:gap-1">
      <LogCallDialog
        truckId={truck.id}
        driverName={truck.driverName}
        phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber}
        callFirst={callStatus !== "skip" && !chalanId}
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

import { FilePlusIcon } from "lucide-react";
import Link from "next/link";

import { CallButtons } from "@/components/trucks/call-log";
import { Button } from "@/components/ui/button";
import type { CallTarget } from "@/lib/call-target";

/** The main things to do with a truck: call, log the call, make a chalan. */
export function TruckActions({
  truck,
  target,
  chalanId,
}: {
  truck: {
    id: string;
    driverPhoneNumber: string | null;
    ownerPhoneNumber: string | null;
  };
  target: CallTarget;
  /** Set while choosing a truck for this chalan. */
  chalanId?: number;
}) {
  return (
    <div className="relative z-10 flex gap-2 max-md:*:flex-auto md:gap-1">
      <CallButtons
        phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber}
        target={target}
        callFirst={!target.warning && !chalanId}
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

import { BanknoteIcon, FilePlusIcon } from "lucide-react";
import Link from "next/link";

import { CallButtons } from "@/components/trucks/call-log";
import { Button } from "@/components/ui/button";
import type { CallTarget } from "@/lib/call-target";
import { cn } from "@/lib/utils";

/** The main things to do with a truck: call, log the call, make a chalan. */
export function TruckActions({
  truck,
  target,
  chalanId,
  iconOnly,
}: {
  truck: {
    id: string;
    driverPhoneNumber: string | null;
    ownerPhoneNumber: string | null;
  };
  target: CallTarget;
  /** Set while choosing a truck for this chalan. */
  chalanId?: number;
  /** For lists, where the same buttons repeat for every truck. */
  iconOnly?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative z-10 flex gap-2 md:gap-1",
        iconOnly ? "-ml-2.5 [&_svg:not([class*='size-'])]:size-5" : "max-md:*:flex-auto",
      )}
    >
      <CallButtons
        phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber}
        target={target}
        callFirst={!target.warning && !chalanId}
        iconOnly={iconOnly}
      />
      {chalanId ? (
        <Button asChild>
          <Link href={`/chalans/${chalanId}/edit?truck=${truck.id}`}>
            <FilePlusIcon />
            Use truck
          </Link>
        </Button>
      ) : (
        <Button
          variant={iconOnly ? "ghost" : "outline"}
          size={iconOnly ? "icon" : "default"}
          title={iconOnly ? "Chalan" : undefined}
          asChild
        >
          <Link href={`/chalans/new?truck=${truck.id}`}>
            <BanknoteIcon />
            <span className={iconOnly ? "sr-only" : undefined}>Chalan</span>
          </Link>
        </Button>
      )}
    </div>
  );
}

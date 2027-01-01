import { BanknoteIcon } from "lucide-react";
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
  clientId,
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
  /** Set while choosing a truck for a new chalan of this client. */
  clientId?: number;
  /** For lists, where the same buttons repeat for every truck. At the right on phones. */
  iconOnly?: boolean;
}) {
  const chalanLabel = chalanId ? `Use for chalan #${chalanId}` : "Chalan";

  return (
    <div
      className={cn(
        "relative z-10 flex gap-2 md:gap-1",
        iconOnly ? "max-md:-mr-2 max-md:ml-auto md:-ml-2.5 [&_svg:not([class*='size-'])]:size-5" : "max-md:*:flex-auto",
      )}
    >
      <CallButtons
        phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber}
        target={target}
        callFirst={!target.warning}
        iconOnly={iconOnly}
      />
      <Button
        variant={iconOnly ? "ghost" : "outline"}
        size={iconOnly ? "icon" : "default"}
        title={iconOnly ? chalanLabel : undefined}
        asChild
      >
        <Link
          href={
            chalanId
              ? `/chalans/${chalanId}/edit?truck=${truck.id}`
              : `/chalans/new?truck=${truck.id}${clientId ? `&client=${clientId}` : ""}`
          }
        >
          <BanknoteIcon />
          <span className={iconOnly ? "sr-only" : undefined}>{chalanLabel}</span>
        </Link>
      </Button>
    </div>
  );
}

import { FilePlusIcon, PencilIcon } from "lucide-react";
import Link from "next/link";

import { PhoneLink } from "@/components/phone-link";
import { DeleteTruckButton } from "@/components/trucks/delete-truck-button";
import { LastCall } from "@/components/trucks/last-call";
import { LogCallDialog } from "@/components/trucks/log-call-dialog";
import { formatSpecs, Rating, truckTitle } from "@/components/trucks/truck-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TruckListItem } from "@/server/trucks";

export function TruckList({
  trucks,
  chalanId,
}: {
  trucks: TruckListItem[];
  /** Set while choosing a truck for this chalan. */
  chalanId?: number;
}) {
  return (
    <ul className="divide-y rounded-xl border">
      {trucks.map((truck) => {
        const title = truckTitle(truck);
        return (
          <li
            key={truck.id}
            className="grid gap-3 p-4 md:grid-cols-[1.2fr_1fr_1.2fr_auto] md:items-center"
          >
            <div className="space-y-1 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/trucks/${truck.id}`} className="text-base font-medium hover:underline">
                  {title}
                </Link>
                {!truck.isActive && <Badge variant="secondary">Inactive</Badge>}
              </div>
              <PhoneLink phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber} />
              {truck.driverAddressDistrict && (
                <p className="text-muted-foreground">Home: {truck.driverAddressDistrict}</p>
              )}
            </div>

            <div className="space-y-1 text-sm">
              {truck.truckNumber && <p>{truck.truckNumber}</p>}
              <p className="text-muted-foreground">{formatSpecs(truck)}</p>
              <Rating value={truck.rating} />
            </div>

            <LastCall call={truck.lastCall} status={truck.callStatus} />

            <div className="flex flex-wrap items-center gap-1">
              <Button asChild>
                {chalanId ? (
                  <Link href={`/chalans/${chalanId}/edit?truck=${truck.id}`}>
                    <FilePlusIcon />
                    Use truck
                  </Link>
                ) : (
                  <Link href={`/chalans/new?truck=${truck.id}`}>
                    <FilePlusIcon />
                    Chalan
                  </Link>
                )}
              </Button>
              <LogCallDialog truckId={truck.id} driverName={truck.driverName} />
              <Button variant="ghost" size="icon" asChild>
                <Link href={`/trucks/${truck.id}/edit`} aria-label={`Edit ${title}`}>
                  <PencilIcon />
                </Link>
              </Button>
              <DeleteTruckButton id={truck.id} name={title} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

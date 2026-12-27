import { PencilIcon } from "lucide-react";
import Link from "next/link";

import { PhoneLink } from "@/components/phone-link";
import { RowLink } from "@/components/row-link";
import { DeleteTruckButton } from "@/components/trucks/delete-truck-button";
import { LastCall } from "@/components/trucks/last-call";
import { TruckActions } from "@/components/trucks/truck-actions";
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
    <ul className="divide-y rounded-xl border bg-card">
      {trucks.map((truck) => {
        const title = truckTitle(truck);
        return (
          <li
            key={truck.id}
            className="relative grid grid-cols-[1fr_auto] gap-3 p-4 max-md:gap-y-2 max-md:p-3 md:grid-cols-[1.2fr_1fr_1.2fr_auto] md:items-center"
          >
            {/* One column on phones, two on larger screens. */}
            <div className="space-y-1 text-sm md:contents">
              <div className="md:space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <RowLink href={`/trucks/${truck.id}`}>{title}</RowLink>
                  <Rating value={truck.rating} />
                  {!truck.isActive && <Badge variant="secondary">Inactive</Badge>}
                </div>
                <div className="hidden space-y-1 md:block">
                  <PhoneLink phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber} />
                  {truck.driverAddressDistrict && (
                    <p className="text-muted-foreground">Home: {truck.driverAddressDistrict}</p>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                {truck.truckNumber && <p>{truck.truckNumber}</p>}
                <p className="text-muted-foreground">{formatSpecs(truck)}</p>
              </div>
            </div>

            <div className="max-w-36 max-md:text-right md:max-w-none">
              <LastCall call={truck.lastCall} status={truck.callStatus} />
            </div>

            <div className="flex items-center gap-1 max-md:col-span-2 max-md:*:first:flex-1">
              <TruckActions truck={truck} callStatus={truck.callStatus} chalanId={chalanId} />
              {/* On phones these are on the truck's own page. */}
              <div className="hidden md:flex">
                <Button variant="ghost" size="icon" asChild>
                  <Link href={`/trucks/${truck.id}/edit`} aria-label={`Edit ${title}`}>
                    <PencilIcon />
                  </Link>
                </Button>
                <DeleteTruckButton id={truck.id} name={title} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

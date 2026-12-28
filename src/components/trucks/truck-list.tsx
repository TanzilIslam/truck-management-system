import { PencilIcon } from "lucide-react";
import Link from "next/link";

import { RowLink } from "@/components/row-link";
import { TruckPhone } from "@/components/trucks/call-log";
import { DeleteTruckButton } from "@/components/trucks/delete-truck-button";
import { LastCall } from "@/components/trucks/last-call";
import { TruckActions } from "@/components/trucks/truck-actions";
import { formatSpecs, Rating, truckTitle } from "@/components/trucks/truck-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCallTarget } from "@/lib/call-target";
import { matchesSavedSearch, searchKey, searchLabel, type SavedSearch } from "@/lib/truck-search";
import type { TruckListItem } from "@/server/trucks";

export function TruckList({
  trucks,
  chalanId,
  savedSearches,
  currentKey,
}: {
  trucks: TruckListItem[];
  /** Set while choosing a truck for this chalan. */
  chalanId?: number;
  savedSearches: SavedSearch[];
  /** The searchKey() of the search shown now. */
  currentKey: string;
}) {
  // Without overflow-anchor the page would scroll along with a truck that moves
  // in the list after a call.
  return (
    <ul className="divide-y rounded-xl border bg-card [overflow-anchor:none]">
      {trucks.map((truck) => {
        const title = truckTitle(truck);
        const target = getCallTarget(truck, truck.callStatus, truck.lastCall);
        const alsoFits = savedSearches.filter(
          (search) => searchKey(search) !== currentKey && matchesSavedSearch(search, truck),
        );
        return (
          <li
            key={truck.id}
            className="relative grid grid-cols-[1fr_auto] gap-3 p-4 max-md:grid-rows-[auto_1fr] max-md:gap-y-1 max-md:p-3 md:grid-cols-[1.2fr_1fr_1.2fr_auto] md:items-center"
          >
            {/* One column on phones, two on larger screens. */}
            <div className="space-y-1 text-sm md:contents">
              <div className="md:space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <RowLink href={`/trucks/${truck.id}`}>{title}</RowLink>
                  <span className="contents max-md:hidden">
                    <Rating value={truck.rating} />
                  </span>
                  {!truck.isActive && <Badge variant="secondary">Inactive</Badge>}
                </div>
                <div className="hidden space-y-1 md:block">
                  <TruckPhone
                    phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber}
                    target={target}
                  />
                  {truck.driverAddressDistrict && (
                    <p className="text-muted-foreground">Home: {truck.driverAddressDistrict}</p>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                {truck.truckNumber && <p>{truck.truckNumber}</p>}
                <p className="text-muted-foreground">{formatSpecs(truck)}</p>
                {alsoFits.length > 0 && (
                  <p className="font-medium">Also fits: {alsoFits.map(searchLabel).join(", ")}</p>
                )}
              </div>
            </div>

            <div className="max-w-36 max-md:row-span-2 max-md:text-right md:max-w-none">
              <LastCall
                truckId={truck.id}
                title={title}
                call={truck.lastCall}
                status={truck.callStatus}
              />
            </div>

            <div className="flex items-center gap-1 max-md:self-end">
              <TruckActions
                truck={truck}
                target={target}
                chalanId={chalanId}
                iconOnly
              />
              <span className="md:hidden">
                <Rating value={truck.rating} />
              </span>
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

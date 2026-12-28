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
import type { CallStatus, LocationFilter } from "@/lib/call-status";
import { getCallTarget } from "@/lib/call-target";
import {
  alsoFitsLabel,
  matchesSavedSearch,
  searchKey,
  type SavedSearch,
  type TruckSearch,
} from "@/lib/truck-search";
import type { TruckListItem } from "@/server/trucks";

/** The status that a tab already says, so its trucks don't repeat it. */
const REPEATED: Partial<Record<LocationFilter, CallStatus>> = {
  in: "near",
  call: "good",
  wait: "skip",
};

export function TruckList({
  trucks,
  chalanId,
  clientId,
  savedSearches,
  current,
  tab,
}: {
  trucks: TruckListItem[];
  /** Set while choosing a truck for this chalan. */
  chalanId?: number;
  /** Set while choosing a truck for a new chalan of this client. */
  clientId?: number;
  savedSearches: SavedSearch[];
  /** The search shown now. */
  current: Partial<TruckSearch>;
  /** Not set for a text search, which finds trucks from every tab. */
  tab?: LocationFilter;
}) {
  const currentKey = searchKey(current);
  // Without overflow-anchor the page would scroll along with a truck that moves
  // in the list after a call.
  return (
    <ul className="divide-y rounded-xl border bg-card [overflow-anchor:none]">
      {trucks.map((truck) => {
        const title = truckTitle(truck);
        const target = getCallTarget(truck, truck.callStatus, truck.lastCall);
        const alsoFits = alsoFitsLabel(
          savedSearches.filter(
            (search) => searchKey(search) !== currentKey && matchesSavedSearch(search, truck),
          ),
          current,
        );
        const number = truck.truckNumber !== title && truck.truckNumber;
        return (
          <li
            key={truck.id}
            className="relative grid grid-cols-[1fr_auto] gap-3 p-4 max-md:gap-y-1 max-md:px-3 max-md:pt-2.5 max-md:pb-1 md:grid-cols-[1.2fr_1fr_1.2fr_auto] md:items-center"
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
                {number && <p className="max-md:hidden">{number}</p>}
                <p className="text-muted-foreground">{formatSpecs(truck)}</p>
                {alsoFits && <p className="font-medium max-md:hidden">Also: {alsoFits}</p>}
              </div>
            </div>

            <div className="max-w-44 max-md:text-right md:max-w-none">
              <LastCall
                truckId={truck.id}
                title={title}
                call={truck.lastCall}
                status={truck.callStatus}
                hideStatus={tab && REPEATED[tab] === truck.callStatus}
              />
            </div>

            {(alsoFits || truck.lastCall?.note) && (
              <div className="col-span-2 space-y-1 text-sm md:hidden">
                {truck.lastCall?.note && (
                  <p className="text-muted-foreground">{truck.lastCall.note}</p>
                )}
                {alsoFits && <p className="font-medium">Also: {alsoFits}</p>}
              </div>
            )}

            <div className="flex items-center gap-1 max-md:col-span-2">
              <TruckActions
                truck={truck}
                target={target}
                chalanId={chalanId}
                clientId={clientId}
                iconOnly
              />
              <span className="ml-auto flex min-w-0 items-center gap-3 text-sm md:hidden">
                {number && <span className="min-w-0 truncate">{number}</span>}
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

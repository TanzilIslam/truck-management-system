import { PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChalanStatusBadge } from "@/components/chalans/chalan-status-badge";
import { DetailsCard } from "@/components/details";
import { PhoneLink } from "@/components/phone-link";
import { RowLink } from "@/components/row-link";
import { CallHistory } from "@/components/trucks/call-history";
import { CallStatusBadge } from "@/components/trucks/call-status-badge";
import { DeleteTruckButton } from "@/components/trucks/delete-truck-button";
import { TruckActions } from "@/components/trucks/truck-actions";
import { TruckPhotos } from "@/components/trucks/truck-photos";
import { formatSpecs, Rating, truckTitle } from "@/components/trucks/truck-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDestination } from "@/lib/chalan-text";
import { formatDay } from "@/lib/dates";
import { formatPlace } from "@/lib/place";
import { matchesSavedSearch, searchLabel } from "@/lib/truck-search";
import { getChalansOf } from "@/server/chalans";
import { getSearchMemory } from "@/server/truck-search";
import { getTruck, getTruckCalls } from "@/server/trucks";

export const metadata: Metadata = { title: "Truck" };

function Color({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="size-4 rounded border" style={{ backgroundColor: value }} />
      {value}
    </span>
  );
}

function address(text: string | null, district: string | null, division: string | null) {
  return [text, formatPlace({ district, division })].filter(Boolean).join(", ");
}

export default async function TruckPage({ params }: PageProps<"/trucks/[id]">) {
  const truck = await getTruck((await params).id);
  if (!truck) notFound();
  const [{ calls, callStatus }, chalans, { savedSearches }] = await Promise.all([
    getTruckCalls(truck.id),
    getChalansOf({ truckId: truck.id }),
    getSearchMemory(),
  ]);
  const title = truckTitle(truck);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center gap-x-1 gap-y-3">
        <div className="flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg md:text-xl font-semibold">{title}</h1>
            {!truck.isActive && <Badge variant="secondary">Inactive</Badge>}
            <Rating value={truck.rating} />
          </div>
          <p className="text-sm text-muted-foreground">{formatSpecs(truck)}</p>
        </div>
        <div className="max-md:order-last max-md:w-full">
          <TruckActions
            truck={truck}
            callStatus={callStatus}
            lastCall={calls[0] ?? null}
            fits={savedSearches
              .filter((search) => matchesSavedSearch(search, truck))
              .map(searchLabel)}
          />
        </div>
        <div className="flex items-center gap-1 pointer-coarse:gap-2">
          <Button variant="outline" asChild>
            <Link href={`/trucks/${truck.id}/edit`}>
              <PencilIcon />
              Edit
            </Link>
          </Button>
          <DeleteTruckButton id={truck.id} name={title} redirectTo="/trucks" />
        </div>
      </div>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Calls</CardTitle>
              <CardAction>
                <CallStatusBadge status={callStatus} call={calls[0] ?? null} />
              </CardAction>
            </CardHeader>
            <CardContent>
              <CallHistory calls={calls} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Chalans ({chalans.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {chalans.length === 0 && (
                <p className="text-sm text-muted-foreground">No chalans yet.</p>
              )}
              <ul className="max-h-96 divide-y overflow-y-auto">
                {chalans.map(({ chalan, client }) => (
                  <li key={chalan.id} className="relative flex items-start justify-between gap-2 py-2 text-sm">
                    <div>
                      <RowLink href={`/chalans/${chalan.id}`}>
                        {client?.clientName ?? "No client"}
                      </RowLink>
                      <p className="text-muted-foreground">
                        {[chalan.date && formatDay(chalan.date), formatDestination(chalan)]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <ChalanStatusBadge status={chalan.status} isDraft={chalan.isDraft} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <DetailsCard
            title="Truck"
            rows={[
              ["Number", truck.truckNumber],
              ["Rotation", truck.truckRotation.join(", ")],
              ["Company", truck.truckCompany],
              ["Model", truck.truckModel],
              ["Body color", truck.truckColor && <Color value={truck.truckColor} />],
              ["Cabinet color", truck.truckCabinetColor && <Color value={truck.truckCabinetColor} />],
              ["Special identity", truck.specialIdentity],
            ]}
          />
          <DetailsCard
            title="Driver"
            rows={[
              ["Name", truck.driverName],
              ["Phone", truck.driverPhoneNumber && <PhoneLink phone={truck.driverPhoneNumber} />],
              ["Address", address(truck.driverAddress, truck.driverAddressDistrict, truck.driverAddressDivision)],
            ]}
          />
          <DetailsCard
            title="Owner"
            rows={[
              ["Name", truck.ownerName],
              ["Phone", truck.ownerPhoneNumber && <PhoneLink phone={truck.ownerPhoneNumber} />],
              ["Address", address(truck.ownerAddress, truck.ownerAddressDistrict, truck.ownerAddressDivision)],
            ]}
          />
        </div>
      </div>

      <TruckPhotos truckId={truck.id} kind="image" title="Truck photos" pathnames={truck.truckImages} />
      <TruckPhotos truckId={truck.id} kind="document" title="Documents" pathnames={truck.truckDocumentImages} />
    </div>
  );
}

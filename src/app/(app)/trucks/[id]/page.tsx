import { PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChalanStatusBadge } from "@/components/chalans/chalan-status-badge";
import { DetailsList, type DetailRow } from "@/components/details";
import { RowLink } from "@/components/row-link";
import { CallHistory } from "@/components/trucks/call-history";
import { TruckPhone } from "@/components/trucks/call-log";
import { CallStatusBadge } from "@/components/trucks/call-status-badge";
import { DeleteTruckButton } from "@/components/trucks/delete-truck-button";
import { TruckActions } from "@/components/trucks/truck-actions";
import { TruckPhotos } from "@/components/trucks/truck-photos";
import { formatSpecs, Rating, truckTitle } from "@/components/trucks/truck-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDestination } from "@/lib/chalan-text";
import { getCallTarget } from "@/lib/call-target";
import { formatDate, formatDay } from "@/lib/dates";
import { formatPlace } from "@/lib/place";
import { getChalansOf } from "@/server/chalans";
import { getTruck, getTruckCalls } from "@/server/trucks";

export const metadata: Metadata = { title: "Truck" };

/** An old color can be a word, like "Red". A code like "#ff0000" says nothing. */
function Color({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-4 rounded border" style={{ backgroundColor: value }} />
      {value.startsWith("#") ? label : `${label}: ${value}`}
    </span>
  );
}

function address(text: string | null, district: string | null, division: string | null) {
  return [text, formatPlace({ district, division })].filter(Boolean).join(", ");
}

export default async function TruckPage({ params }: PageProps<"/trucks/[id]">) {
  const truck = await getTruck((await params).id);
  if (!truck) notFound();
  const [{ calls, callStatus }, chalans] = await Promise.all([
    getTruckCalls(truck.id),
    getChalansOf({ truckId: truck.id }),
  ]);
  const title = truckTitle(truck);
  const target = getCallTarget(truck, callStatus, calls[0] ?? null);

  const specs = [truck.truckNumber !== title && truck.truckNumber, formatSpecs(truck)]
    .filter(Boolean)
    .join(" · ");

  const driverPhone = truck.driverPhoneNumber && (
    <TruckPhone phone={truck.driverPhoneNumber} target={target} />
  );
  const driverAddress = address(
    truck.driverAddress,
    truck.driverAddressDistrict,
    truck.driverAddressDivision,
  );
  const ownerAddress = address(
    truck.ownerAddress,
    truck.ownerAddressDistrict,
    truck.ownerAddressDivision,
  );
  // The form saves the driver again as the owner for "Same as driver".
  const noOwner = !truck.ownerName && !truck.ownerPhoneNumber && !ownerAddress;
  const sameOwner =
    truck.ownerName === truck.driverName &&
    truck.ownerPhoneNumber === truck.driverPhoneNumber &&
    ownerAddress === driverAddress;
  const details: DetailRow[][] = [
    [
      ["Rotation", truck.truckRotation.join(", ")],
      ["Company", truck.truckCompany],
      ["Model", truck.truckModel],
      [
        "Colors",
        (truck.truckColor || truck.truckCabinetColor) && (
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            {truck.truckColor && <Color label="Body" value={truck.truckColor} />}
            {truck.truckCabinetColor && <Color label="Cabinet" value={truck.truckCabinetColor} />}
          </span>
        ),
      ],
      ["Special identity", truck.specialIdentity],
      ["Added", formatDate(truck.createdAt)],
    ],
    [
      // The name is already the title of the page.
      ["Driver", driverPhone || truck.driverName],
      ["Address", driverAddress],
    ],
    noOwner || sameOwner
      ? [
          [
            "Owner",
            <span key="owner" className="text-muted-foreground">
              {noOwner ? "Not added" : "Same as driver"}
            </span>,
          ],
        ]
      : [
          ["Owner", truck.ownerName],
          [
            truck.ownerName ? "Phone" : "Owner",
            truck.ownerPhoneNumber && <TruckPhone phone={truck.ownerPhoneNumber} target={target} />,
          ],
          ["Address", ownerAddress],
        ],
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-4 max-md:space-y-3">
      <div className="flex flex-wrap items-center gap-x-1">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
          <h1 className="min-w-0 text-lg font-semibold break-words md:text-xl">{title}</h1>
          {!truck.isActive && <Badge variant="secondary">Inactive</Badge>}
          <Rating value={truck.rating} />
        </div>
        <div className="max-md:order-last max-md:mt-3 max-md:w-full">
          <TruckActions
            truck={truck}
            target={target}
          />
        </div>
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/trucks/${truck.id}/edit`}>
            <PencilIcon />
            <span className="sr-only">Edit</span>
          </Link>
        </Button>
        <DeleteTruckButton id={truck.id} name={title} redirectTo="/trucks" />
        {specs && <p className="w-full text-sm text-muted-foreground">{specs}</p>}
      </div>

      <div className="grid items-start gap-4 max-md:gap-3 md:grid-cols-2">
        <div className="space-y-4 max-md:space-y-3">
          <Card>
            <CardHeader>
              <CardTitle>Calls</CardTitle>
              <CardAction>
                <CallStatusBadge status={callStatus} call={calls[0] ?? null} />
              </CardAction>
            </CardHeader>
            <CardContent className="max-md:-mt-2">
              <CallHistory calls={calls} limit={3} />
            </CardContent>
          </Card>
          {chalans.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Chalans ({chalans.length})</CardTitle>
              </CardHeader>
              <CardContent className="max-md:-mt-2">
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
          )}
        </div>

        <Card>
          <CardContent className="divide-y">
            {details
              .filter((rows) => rows.some(([, value]) => value))
              .map((rows, i) => (
                <DetailsList
                  key={i}
                  rows={rows}
                  className="grid-cols-[6.5rem_1fr] gap-x-2 py-3 first:pt-0 last:pb-0"
                />
              ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-3">
          <TruckPhotos truckId={truck.id} kind="image" title="Truck photos" pathnames={truck.truckImages} />
          <TruckPhotos truckId={truck.id} kind="document" title="Documents" pathnames={truck.truckDocumentImages} />
        </CardContent>
      </Card>
    </div>
  );
}

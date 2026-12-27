import { PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { PhoneLink } from "@/components/phone-link";
import { CallHistory } from "@/components/trucks/call-history";
import { DeleteTruckButton } from "@/components/trucks/delete-truck-button";
import { LastCall } from "@/components/trucks/last-call";
import { LogCallDialog } from "@/components/trucks/log-call-dialog";
import { TruckPhotos } from "@/components/trucks/truck-photos";
import { formatSpecs, Rating, truckTitle } from "@/components/trucks/truck-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPlace } from "@/lib/place";
import { getTruck, getTruckCalls } from "@/server/trucks";

export const metadata: Metadata = { title: "Truck" };

function Details({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="break-words">{value || "–"}</dd>
        </div>
      ))}
    </dl>
  );
}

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
  const { calls, callStatus } = await getTruckCalls(truck.id);
  const title = truckTitle(truck);

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold">{title}</h1>
            {!truck.isActive && <Badge variant="secondary">Inactive</Badge>}
            <Rating value={truck.rating} />
          </div>
          <p className="text-sm text-muted-foreground">{formatSpecs(truck)}</p>
        </div>
        <div className="flex items-center gap-1">
          <LogCallDialog truckId={truck.id} driverName={truck.driverName} />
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
        <Card>
          <CardHeader>
            <CardTitle>Calls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <LastCall call={calls[0] ?? null} status={callStatus} />
            <CallHistory calls={calls} />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Truck</CardTitle>
            </CardHeader>
            <CardContent>
              <Details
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
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Driver</CardTitle>
            </CardHeader>
            <CardContent>
              <Details
                rows={[
                  ["Name", truck.driverName],
                  ["Phone", truck.driverPhoneNumber && <PhoneLink phone={truck.driverPhoneNumber} />],
                  ["Address", address(truck.driverAddress, truck.driverAddressDistrict, truck.driverAddressDivision)],
                ]}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Owner</CardTitle>
            </CardHeader>
            <CardContent>
              <Details
                rows={[
                  ["Name", truck.ownerName],
                  ["Phone", truck.ownerPhoneNumber && <PhoneLink phone={truck.ownerPhoneNumber} />],
                  ["Address", address(truck.ownerAddress, truck.ownerAddressDistrict, truck.ownerAddressDivision)],
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <TruckPhotos truckId={truck.id} kind="image" title="Truck photos" pathnames={truck.truckImages} />
      <TruckPhotos truckId={truck.id} kind="document" title="Documents" pathnames={truck.truckDocumentImages} />
    </div>
  );
}

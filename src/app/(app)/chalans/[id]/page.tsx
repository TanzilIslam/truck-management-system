import { PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChalanDriverPhone } from "@/components/chalans/chalan-driver-phone";
import { DeleteChalanButton } from "@/components/chalans/delete-chalan-button";
import { StatusSelect } from "@/components/chalans/status-select";
import { DetailsCard } from "@/components/details";
import { PageHeader } from "@/components/page-header";
import { PhoneLink } from "@/components/phone-link";
import { formatSpecs, truckTitle } from "@/components/trucks/truck-summary";
import { Button } from "@/components/ui/button";
import { formatDestination } from "@/lib/chalan-text";
import { formatDay } from "@/lib/dates";
import { formatTaka } from "@/lib/money";
import { getChalan } from "@/server/chalans";

export const metadata: Metadata = { title: "Chalan" };

export default async function ChalanPage({ params }: PageProps<"/chalans/[id]">) {
  const row = await getChalan((await params).id);
  if (!row) notFound();
  const { chalan, client, productName, truck } = row;
  const truckPhone = truck?.driverPhoneNumber ?? truck?.ownerPhoneNumber;

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <PageHeader title={`Chalan #${chalan.id}`}>
        <div className="flex items-center gap-1">
          <StatusSelect id={chalan.id} status={chalan.status} isDraft={chalan.isDraft} />
          <Button variant="outline" asChild>
            <Link href={`/chalans/${chalan.id}/edit`}>
              <PencilIcon />
              Edit
            </Link>
          </Button>
          <DeleteChalanButton id={chalan.id} redirectTo="/chalans" />
        </div>
      </PageHeader>

      <div className="grid items-start gap-4 md:grid-cols-2">
        <DetailsCard
          title="Order"
          rows={[
            ["Date", chalan.date && formatDay(chalan.date)],
            ["Destination", formatDestination(chalan)],
            ["Product", productName],
            ["Quantity", chalan.quantity !== null && `${chalan.quantity} ton`],
            ["Bags", chalan.numberOfBags],
            ["Receiver", chalan.receiverName],
            [
              "Receiver phone",
              chalan.receiverPhoneNumber && <PhoneLink phone={chalan.receiverPhoneNumber} />,
            ],
          ]}
        />
        <DetailsCard
          title="Price"
          rows={[
            ["Charge", chalan.chargeAmount !== null && formatTaka(chalan.chargeAmount)],
            ["Advance", chalan.advancedAmount !== null && formatTaka(chalan.advancedAmount)],
            ["Commission", chalan.commissionAmount !== null && formatTaka(chalan.commissionAmount)],
            ["Due", chalan.dueAmount !== null && formatTaka(chalan.dueAmount)],
          ]}
        />
        <DetailsCard
          title="Client"
          rows={[
            [
              "Name",
              client && (
                <Link href={`/clients/${client.id}`} className="hover:underline">
                  {client.clientName}
                </Link>
              ),
            ],
            [
              "Phone",
              client?.clientPhoneNumber && <PhoneLink phone={client.clientPhoneNumber} />,
            ],
            ["Address", client?.clientAddress],
          ]}
        />
        <DetailsCard
          title="Truck"
          rows={[
            [
              "Driver",
              truck && (
                <Link href={`/trucks/${truck.id}`} className="hover:underline">
                  {truckTitle(truck)}
                </Link>
              ),
            ],
            [
              "Phone",
              truck && truckPhone && <ChalanDriverPhone truck={truck} />,
            ],
            ["Truck number", truck?.truckNumber],
            ["Size", truck && formatSpecs(truck)],
          ]}
        />
      </div>
    </div>
  );
}

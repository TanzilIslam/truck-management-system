import { PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { ChalanDriverPhone } from "@/components/chalans/chalan-driver-phone";
import { DeleteChalanButton } from "@/components/chalans/delete-chalan-button";
import { StatusSelect } from "@/components/chalans/status-select";
import { DetailsList, type DetailRow } from "@/components/details";
import { CallButton, PhoneLink } from "@/components/phone-link";
import { formatSpecs, truckTitle } from "@/components/trucks/truck-summary";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDestination } from "@/lib/chalan-text";
import { formatDay } from "@/lib/dates";
import { formatTaka } from "@/lib/money";
import { cn } from "@/lib/utils";
import { getChalan } from "@/server/chalans";

export const metadata: Metadata = { title: "Chalan" };

const LINK = "font-medium underline underline-offset-4";

/** A client or driver: the name, the phone number beside it, and more below. */
function Contact({ children, below }: { children: ReactNode; below?: string | null }) {
  return (
    <>
      <span className="flex flex-wrap items-center gap-x-4">{children}</span>
      {below && <span className="block text-muted-foreground">{below}</span>}
    </>
  );
}

export default async function ChalanPage({ params }: PageProps<"/chalans/[id]">) {
  const row = await getChalan((await params).id);
  if (!row) notFound();
  const { chalan, client, productName, truck } = row;

  const goods = [
    productName,
    chalan.quantity !== null && `${chalan.quantity} ton`,
    chalan.numberOfBags !== null && `${chalan.numberOfBags} bags`,
  ];
  const money = (
    [
      ["Charge", chalan.chargeAmount],
      ["Advance", chalan.advancedAmount],
      ["Commission", chalan.commissionAmount],
      ["Due", chalan.dueAmount],
    ] as const
  ).filter(([, amount]) => amount !== null);

  const lists: DetailRow[][] = [
    [
      ["Destination", formatDestination(chalan)],
      ["Goods", goods.filter(Boolean).join(" · ")],
      [
        "Receiver",
        (chalan.receiverName || chalan.receiverPhoneNumber) && (
          <Contact>
            {chalan.receiverName}
            {chalan.receiverPhoneNumber && <PhoneLink phone={chalan.receiverPhoneNumber} />}
          </Contact>
        ),
      ],
    ],
    [
      [
        "Driver",
        truck ? (
          <Contact
            below={[truck.truckNumber !== truckTitle(truck) && truck.truckNumber, formatSpecs(truck)]
              .filter(Boolean)
              .join(" · ")}
          >
            <Link href={`/trucks/${truck.id}`} className={LINK}>
              {truckTitle(truck)}
            </Link>
            <ChalanDriverPhone truck={truck} />
          </Contact>
        ) : (
          <span className="text-muted-foreground">No truck</span>
        ),
      ],
    ],
    [
      [
        "Client",
        client && (
          <Contact below={client.clientAddress}>
            <Link href={`/clients/${client.id}`} className={LINK}>
              {client.clientName}
            </Link>
            <PhoneLink phone={client.clientPhoneNumber} />
          </Contact>
        ),
      ],
    ],
  ];
  const [order, ...people] = lists
    .filter((rows) => rows.some(([, value]) => value))
    .map((rows) => (
      <DetailsList
        key={rows[0][0]}
        rows={rows}
        className="grid-cols-[5.5rem_1fr] gap-x-2 py-3 first:pt-0 last:pb-0"
      />
    ));

  return (
    <div className="mx-auto max-w-3xl space-y-4 max-md:space-y-3">
      <div className="space-y-1">
        <div className="flex items-center gap-1">
          <h1 className="min-w-0 flex-1 text-lg font-semibold break-words md:text-xl">
            {client?.clientName ?? "No client"}
          </h1>
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/chalans/${chalan.id}/edit`}>
              <PencilIcon />
              <span className="sr-only">Edit</span>
            </Link>
          </Button>
          <DeleteChalanButton id={chalan.id} redirectTo="/chalans" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            Chalan #{chalan.id} · {chalan.date ? formatDay(chalan.date) : "No date"}
          </p>
          <StatusSelect id={chalan.id} status={chalan.status} isDraft={chalan.isDraft} />
        </div>
      </div>

      <div className="flex gap-2 empty:hidden md:hidden">
        {truck && <ChalanDriverPhone truck={truck} show="button" />}
        {client && (
          <CallButton
            phone={client.clientPhoneNumber}
            variant="outline"
            label="Call client"
            className="flex-1"
          />
        )}
      </div>

      <Card>
        <CardContent className="divide-y">
          {order}
          {money.length > 0 && (
            <dl className="flex flex-wrap gap-x-5 gap-y-2 py-3 text-sm">
              {money.map(([label, amount]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd
                    className={cn(
                      "font-medium tabular-nums",
                      label === "Due" && !!amount && "text-destructive",
                    )}
                  >
                    {formatTaka(amount)}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {people}
        </CardContent>
      </Card>
    </div>
  );
}

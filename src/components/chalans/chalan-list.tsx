import { PencilIcon } from "lucide-react";
import Link from "next/link";

import { DeleteChalanButton } from "@/components/chalans/delete-chalan-button";
import { StatusSelect } from "@/components/chalans/status-select";
import { PhoneLink } from "@/components/phone-link";
import { RowLink } from "@/components/row-link";
import { truckTitle } from "@/components/trucks/truck-summary";
import { Button } from "@/components/ui/button";
import { formatDestination } from "@/lib/chalan-text";
import { formatDay } from "@/lib/dates";
import { formatTaka } from "@/lib/money";
import type { ChalanRow } from "@/server/chalans";

export function ChalanList({
  rows,
  showClient = true,
}: {
  rows: ChalanRow[];
  /** Off on a client's own page, where every row has the same client. */
  showClient?: boolean;
}) {
  return (
    <ul className="divide-y rounded-xl border bg-card">
      {rows.map(({ chalan, client, productName, truck }) => {
        const day = chalan.date ? formatDay(chalan.date) : "No date";
        const goods = [productName, chalan.quantity !== null && `${chalan.quantity} ton`];
        return (
          <li
            key={chalan.id}
            className="relative grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 p-4 max-md:gap-y-1 max-md:p-3 text-sm max-md:pb-2 md:grid-cols-[1.1fr_1fr_1fr_12.5rem] md:items-center"
          >
            <div className="space-y-1">
              <RowLink href={`/chalans/${chalan.id}`}>
                {showClient ? (client?.clientName ?? "No client") : day}
              </RowLink>
              <p className="text-muted-foreground">
                #{chalan.id}
                {showClient && ` · ${day}`}
              </p>
              <p>{formatDestination(chalan)}</p>
            </div>

            <div className="max-md:order-last max-md:col-span-2 max-md:flex max-md:items-center max-md:justify-between md:space-y-1">
              {truck ? (
                <>
                  <Link href={`/trucks/${truck.id}`} className="relative z-10 inline-flex items-center hover:underline pointer-coarse:min-h-8">
                    {truckTitle(truck)}
                  </Link>
                  <div>
                    <PhoneLink phone={truck.driverPhoneNumber ?? truck.ownerPhoneNumber} />
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground">No truck</p>
              )}
            </div>

            <div className="space-y-1 max-md:col-span-2">
              <p className="empty:hidden">{goods.filter(Boolean).join(" · ")}</p>
              <p className="text-muted-foreground">
                Charge {formatTaka(chalan.chargeAmount)} · Due {formatTaka(chalan.dueAmount)}
              </p>
            </div>

            <div className="relative z-10 flex items-center gap-1 self-start max-md:col-start-2 max-md:row-start-1 md:justify-end md:self-center">
              <StatusSelect id={chalan.id} status={chalan.status} isDraft={chalan.isDraft} />
              {/* On phones these are on the chalan's own page. */}
              <div className="hidden md:flex">
                <Button variant="ghost" size="icon" asChild>
                  <Link href={`/chalans/${chalan.id}/edit`} aria-label={`Edit chalan ${chalan.id}`}>
                    <PencilIcon />
                  </Link>
                </Button>
                <DeleteChalanButton id={chalan.id} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

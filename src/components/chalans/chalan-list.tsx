import { PencilIcon } from "lucide-react";
import Link from "next/link";

import { ChalanDriverPhone } from "@/components/chalans/chalan-driver-phone";
import { DeleteChalanButton } from "@/components/chalans/delete-chalan-button";
import { StatusSelect } from "@/components/chalans/status-select";
import { RowLink } from "@/components/row-link";
import { truckTitle } from "@/components/trucks/truck-summary";
import { Button } from "@/components/ui/button";
import { formatDestination } from "@/lib/chalan-text";
import { formatDayInList } from "@/lib/dates";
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
        const day = chalan.date ? formatDayInList(chalan.date) : "No date";
        const destination = formatDestination(chalan);
        const goods = [productName, chalan.quantity !== null && `${chalan.quantity}\u00a0ton`]
          .filter(Boolean)
          .join(" ");
        const money = (
          <>
            {chalan.chargeAmount !== null && (
              <span className="font-medium">{formatTaka(chalan.chargeAmount)}</span>
            )}
            {/* Only money that is still owed. */}
            {!!chalan.dueAmount && (
              <span className="text-destructive">Due {formatTaka(chalan.dueAmount)}</span>
            )}
          </>
        );
        const driver = truck ? (
          <Link
            href={`/trucks/${truck.id}`}
            className="relative z-10 inline-flex min-w-0 items-center hover:underline pointer-coarse:min-h-8"
          >
            <span className="truncate">{truckTitle(truck)}</span>
          </Link>
        ) : (
          <span className="text-muted-foreground">No truck</span>
        );
        return (
          <li
            key={chalan.id}
            className="relative grid grid-cols-[1fr_auto] gap-x-3 p-4 text-sm max-md:px-3 max-md:pt-2 max-md:pb-1 md:grid-cols-[1.1fr_1fr_1fr_12.5rem] md:items-center"
          >
            <div className="min-w-0 space-y-1 max-md:self-center">
              <RowLink href={`/chalans/${chalan.id}`}>
                {showClient ? (client?.clientName ?? "No client") : day}
              </RowLink>
              <div className="space-y-1 max-md:hidden">
                <p className="text-muted-foreground">
                  #{chalan.id}
                  {showClient && ` · ${day}`}
                </p>
                <p>{destination}</p>
              </div>
            </div>

            {/* Two lines on phones, two columns on larger screens. */}
            <div className="col-span-2 mt-1 text-muted-foreground md:hidden">
              {showClient && `${day} · `}
              <span className="text-foreground">{destination}</span>
              {goods && ` · ${goods}`}
            </div>
            <div className="col-span-2 flex min-h-9 items-center gap-1 md:hidden">
              {truck && (
                <span className="relative z-10 -ml-2.5 [&_svg:not([class*='size-'])]:size-5">
                  <ChalanDriverPhone truck={truck} show="icon" />
                </span>
              )}
              {driver}
              <span className="ml-auto flex shrink-0 gap-2 pl-2">{money}</span>
            </div>

            <div className="space-y-1 max-md:hidden">
              {driver}
              {truck && (
                <div>
                  <ChalanDriverPhone truck={truck} />
                </div>
              )}
            </div>
            <div className="space-y-1 max-md:hidden">
              <p className="empty:hidden">{goods}</p>
              <p className="flex flex-wrap gap-x-2 empty:hidden">{money}</p>
            </div>

            <div className="relative z-10 flex items-center gap-1 max-md:col-start-2 max-md:row-start-1 md:justify-end md:self-center">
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

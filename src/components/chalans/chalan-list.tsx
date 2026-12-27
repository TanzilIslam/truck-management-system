import { PencilIcon } from "lucide-react";
import Link from "next/link";

import { DeleteChalanButton } from "@/components/chalans/delete-chalan-button";
import { StatusSelect } from "@/components/chalans/status-select";
import { PhoneLink } from "@/components/phone-link";
import { truckTitle } from "@/components/trucks/truck-summary";
import { Button } from "@/components/ui/button";
import { formatDestination } from "@/lib/chalan-text";
import { formatDay } from "@/lib/dates";
import { formatTaka } from "@/lib/money";
import type { ChalanRow } from "@/server/chalans";

export function ChalanList({ rows }: { rows: ChalanRow[] }) {
  return (
    <ul className="divide-y rounded-xl border">
      {rows.map(({ chalan, client, productName, truck }) => (
        <li
          key={chalan.id}
          className="grid gap-3 p-4 text-sm md:grid-cols-[1.1fr_1fr_1fr_12.5rem] md:items-center"
        >
          <div className="space-y-1">
            <Link href={`/chalans/${chalan.id}`} className="text-base font-medium hover:underline">
              {client?.clientName ?? "No client"}
            </Link>
            <p className="text-muted-foreground">
              #{chalan.id} · {chalan.date ? formatDay(chalan.date) : "No date"}
            </p>
            <p>{formatDestination(chalan)}</p>
          </div>

          <div className="space-y-1">
            {truck ? (
              <>
                <Link href={`/trucks/${truck.id}`} className="hover:underline">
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

          <div className="space-y-1">
            <p>
              {[productName, chalan.quantity !== null && `${chalan.quantity} ton`]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p className="text-muted-foreground">
              Charge {formatTaka(chalan.chargeAmount)} · Due {formatTaka(chalan.dueAmount)}
            </p>
          </div>

          <div className="flex items-center gap-1 md:justify-end">
            <StatusSelect id={chalan.id} status={chalan.status} isDraft={chalan.isDraft} />
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/chalans/${chalan.id}/edit`} aria-label={`Edit chalan ${chalan.id}`}>
                <PencilIcon />
              </Link>
            </Button>
            <DeleteChalanButton id={chalan.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}

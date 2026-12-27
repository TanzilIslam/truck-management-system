import { PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChalanStatusBadge } from "@/components/chalan-status-badge";
import { ClientDialog } from "@/components/clients/client-dialog";
import { EmptyList } from "@/components/empty-list";
import { PageHeader } from "@/components/page-header";
import { PhoneLink } from "@/components/phone-link";
import { truckTitle } from "@/components/trucks/truck-summary";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDay } from "@/lib/dates";
import { formatTaka } from "@/lib/money";
import { getClient, getClientChalans } from "@/server/clients";
import { getMokams } from "@/server/mokams";

export const metadata: Metadata = { title: "Client" };

export default async function ClientPage({ params }: PageProps<"/clients/[id]">) {
  const client = await getClient((await params).id);
  if (!client) notFound();
  const [chalans, mokams] = await Promise.all([getClientChalans(client.id), getMokams()]);
  const clientMokams = mokams.filter((m) => client.mokamIds.includes(m.id));

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-sm">
        <PageHeader title={client.clientName}>
          <ClientDialog
            client={client}
            mokams={mokams}
            trigger={
              <Button variant="outline">
                <PencilIcon />
                Edit
              </Button>
            }
          />
        </PageHeader>
        <PhoneLink phone={client.clientPhoneNumber} />
        {client.clientAddress && <p>{client.clientAddress}</p>}
        {client.rotation.length > 0 && (
          <p className="text-muted-foreground">Rotation: {client.rotation.join(", ")}</p>
        )}
        {clientMokams.length > 0 && (
          <p className="text-muted-foreground">
            Mokams: {clientMokams.map((m) => m.name).join(", ")}
          </p>
        )}
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">Order history ({chalans.length})</h2>
        {chalans.length === 0 ? (
          <EmptyList title="No orders yet" />
        ) : (
          <div className="rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Truck</TableHead>
                  <TableHead className="text-right">Charge</TableHead>
                  <TableHead className="text-right">Due</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chalans.map((chalan) => (
                  <TableRow key={chalan.id}>
                    <TableCell>{chalan.date ? formatDay(chalan.date) : "–"}</TableCell>
                    <TableCell>
                      <p>
                        {[chalan.destinationDetails, chalan.destination].filter(Boolean).join(", ")}
                      </p>
                      <p className="text-muted-foreground">{chalan.receiverName}</p>
                    </TableCell>
                    <TableCell>
                      <p>{chalan.productName ?? "–"}</p>
                      {chalan.quantity !== null && (
                        <p className="text-muted-foreground">{chalan.quantity} ton</p>
                      )}
                    </TableCell>
                    <TableCell>
                      {chalan.truck ? (
                        <Link href={`/trucks/${chalan.truck.id}`} className="hover:underline">
                          {truckTitle(chalan.truck)}
                        </Link>
                      ) : (
                        "–"
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatTaka(chalan.chargeAmount)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatTaka(chalan.dueAmount)}
                    </TableCell>
                    <TableCell>
                      <ChalanStatusBadge status={chalan.status} isDraft={chalan.isDraft} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}

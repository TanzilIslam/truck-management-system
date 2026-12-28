import { BanknoteIcon, PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChalanList } from "@/components/chalans/chalan-list";
import { ClientDialog } from "@/components/clients/client-dialog";
import { DeleteClientButton } from "@/components/clients/delete-client-button";
import { EmptyList } from "@/components/empty-list";
import { CallButton, PhoneLink } from "@/components/phone-link";
import { Button } from "@/components/ui/button";
import { formatTaka } from "@/lib/money";
import { getChalansOf } from "@/server/chalans";
import { getClient } from "@/server/clients";
import { getMokams } from "@/server/mokams";

export const metadata: Metadata = { title: "Client" };

export default async function ClientPage({ params }: PageProps<"/clients/[id]">) {
  const client = await getClient((await params).id);
  if (!client) notFound();
  const [chalans, mokams] = await Promise.all([getChalansOf({ clientId: client.id }), getMokams()]);
  const clientMokams = mokams.filter((m) => client.mokamIds.includes(m.id));

  // Drafts, and orders that did not happen, are not owed.
  const owed = chalans
    .filter(
      ({ chalan }) =>
        !chalan.isDraft && chalan.status !== "Failed" && chalan.status !== "Cancelled",
    )
    .reduce((sum, { chalan }) => sum + (chalan.dueAmount ?? 0), 0);

  return (
    <div className="space-y-4 max-md:space-y-3">
      <div className="space-y-1 text-sm">
        <div className="flex items-center gap-1">
          <h1 className="min-w-0 flex-1 text-lg font-semibold break-words md:text-xl">
            {client.clientName}
          </h1>
          <ClientDialog
            client={client}
            mokams={mokams}
            trigger={
              <Button variant="ghost" size="icon">
                <PencilIcon />
                <span className="sr-only">Edit</span>
              </Button>
            }
          />
          <DeleteClientButton
            id={client.id}
            name={client.clientName}
            chalanCount={chalans.length}
            redirectTo="/clients"
          />
        </div>
        <div className="flex flex-wrap items-center gap-x-4 empty:hidden">
          <PhoneLink phone={client.clientPhoneNumber} />
          {client.clientAddress && (
            <p className="min-w-0 break-words text-muted-foreground">{client.clientAddress}</p>
          )}
        </div>
        {client.rotation.length > 0 && (
          <p>
            <span className="text-muted-foreground">Rotation</span> {client.rotation.join(", ")}
          </p>
        )}
        {clientMokams.length > 0 && (
          <p>
            <span className="text-muted-foreground">Mokams</span>{" "}
            {clientMokams.map((m) => m.name).join(", ")}
          </p>
        )}
      </div>

      <div className="flex gap-2">
        <CallButton phone={client.clientPhoneNumber} className="flex-1" />
        <Button variant="outline" className="max-md:flex-1" asChild>
          <Link href={`/chalans/new?client=${client.id}`}>
            <BanknoteIcon />
            Add chalan
          </Link>
        </Button>
      </div>

      <section className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h2 className="font-semibold">Order history ({chalans.length})</h2>
          {owed > 0 && (
            <p className="text-sm font-medium text-destructive">Total due {formatTaka(owed)}</p>
          )}
        </div>
        {chalans.length === 0 ? (
          <EmptyList title="No orders yet" />
        ) : (
          <ChalanList rows={chalans} showClient={false} />
        )}
      </section>
    </div>
  );
}

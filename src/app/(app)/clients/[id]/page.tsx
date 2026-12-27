import { PencilIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ChalanList } from "@/components/chalans/chalan-list";
import { ClientDialog } from "@/components/clients/client-dialog";
import { DeleteClientButton } from "@/components/clients/delete-client-button";
import { EmptyList } from "@/components/empty-list";
import { PageHeader } from "@/components/page-header";
import { PhoneLink } from "@/components/phone-link";
import { Button } from "@/components/ui/button";
import { getChalansOf } from "@/server/chalans";
import { getClient } from "@/server/clients";
import { getMokams } from "@/server/mokams";

export const metadata: Metadata = { title: "Client" };

export default async function ClientPage({ params }: PageProps<"/clients/[id]">) {
  const client = await getClient((await params).id);
  if (!client) notFound();
  const [chalans, mokams] = await Promise.all([getChalansOf({ clientId: client.id }), getMokams()]);
  const clientMokams = mokams.filter((m) => client.mokamIds.includes(m.id));

  return (
    <div className="space-y-6">
      <div className="space-y-1 text-sm">
        <PageHeader title={client.clientName}>
          <div className="flex items-center gap-1 pointer-coarse:gap-3">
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
            <DeleteClientButton
              id={client.id}
              name={client.clientName}
              chalanCount={chalans.length}
              redirectTo="/clients"
            />
          </div>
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
          <ChalanList rows={chalans} showClient={false} />
        )}
      </section>
    </div>
  );
}

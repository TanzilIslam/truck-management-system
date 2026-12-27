import type { Metadata } from "next";

import { ClientDialog } from "@/components/clients/client-dialog";
import { ClientList } from "@/components/clients/client-list";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { getClients } from "@/server/clients";
import { getMokams } from "@/server/mokams";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  const [clients, mokams] = await Promise.all([getClients(), getMokams()]);

  return (
    <div className="space-y-4">
      <PageHeader title="Clients" count={clients.length}>
        <ClientDialog mokams={mokams} trigger={<Button size="lg">Add client</Button>} />
      </PageHeader>
      <ClientList clients={clients} mokams={mokams} />
    </div>
  );
}

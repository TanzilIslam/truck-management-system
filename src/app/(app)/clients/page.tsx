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
      {/* On phones the add button is beside the search. */}
      <div className="max-md:sr-only">
        <PageHeader title="Clients" count={clients.length}>
          <ClientDialog
            mokams={mokams}
            trigger={
              <Button size="lg" className="max-md:hidden">
                Add client
              </Button>
            }
          />
        </PageHeader>
      </div>
      <ClientList clients={clients} mokams={mokams} />
    </div>
  );
}

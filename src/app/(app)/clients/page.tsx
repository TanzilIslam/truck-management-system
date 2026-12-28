import type { Metadata } from "next";

import { ClientList } from "@/components/clients/client-list";
import { getClients } from "@/server/clients";
import { getMokams } from "@/server/mokams";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  const [clients, mokams] = await Promise.all([getClients(), getMokams()]);

  return <ClientList clients={clients} mokams={mokams} />;
}

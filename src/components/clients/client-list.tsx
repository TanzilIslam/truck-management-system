"use client";

import Link from "next/link";
import { useState } from "react";

import { ClientDialog } from "@/components/clients/client-dialog";
import { EmptyList } from "@/components/empty-list";
import { PhoneLink } from "@/components/phone-link";
import { RowActions } from "@/components/row-actions";
import { Input } from "@/components/ui/input";
import { plural } from "@/lib/plural";
import { deleteClient } from "@/server/client-actions";
import type { ClientItem } from "@/server/clients";
import type { MokamItem } from "@/server/mokams";

export function ClientList({
  clients,
  mokams,
}: {
  clients: ClientItem[];
  mokams: MokamItem[];
}) {
  const [search, setSearch] = useState("");
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = clients.filter((client) => {
    const text = [client.clientName, client.clientPhoneNumber, client.clientAddress]
      .join(" ")
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const mokamNames = new Map(mokams.map((m) => [m.id, m.name]));

  return (
    <div className="space-y-4">
      <Input
        type="search"
        aria-label="Search clients"
        placeholder="Search name, phone or address"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {visible.length === 0 && <EmptyList title="No clients found" />}
      {visible.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {visible.map((client) => {
            const clientMokams = client.mokamIds
              .map((id) => mokamNames.get(id))
              .filter(Boolean);
            return (
              <li
                key={client.id}
                className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 p-4 text-sm md:grid-cols-[1.2fr_1fr_auto] md:items-center"
              >
                <div className="space-y-1">
                  <Link href={`/clients/${client.id}`} className="text-base font-medium hover:underline">
                    {client.clientName}
                  </Link>
                  <div>
                    <PhoneLink phone={client.clientPhoneNumber} />
                  </div>
                  {client.clientAddress && (
                    <p className="text-muted-foreground">{client.clientAddress}</p>
                  )}
                </div>
                <div className="order-last col-span-2 space-y-1 md:order-none md:col-span-1">
                  <p>{plural(client.chalanCount, "chalan")}</p>
                  {client.rotation.length > 0 && (
                    <p className="text-muted-foreground">Rotation: {client.rotation.join(", ")}</p>
                  )}
                  {clientMokams.length > 0 && (
                    <p className="text-muted-foreground">Mokams: {clientMokams.join(", ")}</p>
                  )}
                </div>
                <RowActions
                  name={client.clientName}
                  edit={(trigger) => (
                    <ClientDialog client={client} mokams={mokams} trigger={trigger} />
                  )}
                  deleteDescription={
                    client.chalanCount > 0
                      ? `${plural(client.chalanCount, "chalan")} will stay, but no longer show this client. This can't be undone.`
                      : "This can't be undone."
                  }
                  onDelete={() => deleteClient(client.id)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

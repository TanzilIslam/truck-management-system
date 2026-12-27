"use client";

import { PencilIcon } from "lucide-react";
import { useState } from "react";

import { ClientDialog } from "@/components/clients/client-dialog";
import { DeleteClientButton } from "@/components/clients/delete-client-button";
import { EmptyList } from "@/components/empty-list";
import { CallButton, PhoneLink } from "@/components/phone-link";
import { RowLink } from "@/components/row-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { plural } from "@/lib/plural";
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
        <ul className="divide-y rounded-xl border bg-card">
          {visible.map((client) => {
            const clientMokams = client.mokamIds
              .map((id) => mokamNames.get(id))
              .filter(Boolean);
            return (
              <li
                key={client.id}
                className="relative grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 p-4 max-md:gap-y-1 max-md:p-3 text-sm md:grid-cols-[1.2fr_1fr_auto] md:items-center"
              >
                <div className="space-y-1">
                  <RowLink href={`/clients/${client.id}`}>{client.clientName}</RowLink>
                  <div className="hidden md:block">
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
                <div className="relative z-10 flex items-center gap-1">
                  <CallButton phone={client.clientPhoneNumber} variant="outline" />
                  {/* On phones these are on the client's own page. */}
                  <div className="hidden md:flex">
                    <ClientDialog
                      client={client}
                      mokams={mokams}
                      trigger={
                        <Button variant="ghost" size="icon" aria-label={`Edit ${client.clientName}`}>
                          <PencilIcon />
                        </Button>
                      }
                    />
                    <DeleteClientButton
                      id={client.id}
                      name={client.clientName}
                      chalanCount={client.chalanCount}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

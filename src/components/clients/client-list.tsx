"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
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
      <div className="flex gap-2 max-md:sticky max-md:top-0 max-md:z-20 max-md:-mx-4 max-md:-mt-2 max-md:mb-2 max-md:bg-background max-md:px-4 max-md:py-2">
        <Input
          type="search"
          aria-label="Search clients"
          placeholder="Name, phone or address"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <ClientDialog
          mokams={mokams}
          trigger={
            <Button size="icon" className="shrink-0 md:hidden">
              <PlusIcon />
              <span className="sr-only">Add client</span>
            </Button>
          }
        />
      </div>
      {visible.length === 0 && <EmptyList title="No clients found" />}
      {visible.length > 0 && (
        <ul className="divide-y rounded-xl border bg-card">
          {visible.map((client) => {
            const clientMokams = client.mokamIds
              .map((id) => mokamNames.get(id))
              .filter(Boolean);
            const summary = [
              client.clientAddress,
              client.rotation.join(", "),
              client.chalanCount > 0 && plural(client.chalanCount, "chalan"),
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <li
                key={client.id}
                className="relative grid grid-cols-[1fr_auto] items-center gap-x-3 p-4 text-sm max-md:min-h-14 max-md:px-3 max-md:py-2 md:grid-cols-[1.2fr_1fr_auto]"
              >
                <div className="min-w-0 space-y-1 max-md:space-y-0.5">
                  <RowLink href={`/clients/${client.id}`}>{client.clientName}</RowLink>
                  {/* Two lines on phones. Larger screens have room for everything. */}
                  {summary && (
                    <p className="line-clamp-2 text-muted-foreground md:hidden">{summary}</p>
                  )}
                  <div className="space-y-1 max-md:hidden">
                    <PhoneLink phone={client.clientPhoneNumber} />
                    {client.clientAddress && (
                      <p className="text-muted-foreground">{client.clientAddress}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-1 max-md:hidden">
                  <p>{plural(client.chalanCount, "chalan")}</p>
                  {client.rotation.length > 0 && (
                    <p className="text-muted-foreground">Rotation: {client.rotation.join(", ")}</p>
                  )}
                  {clientMokams.length > 0 && (
                    <p className="text-muted-foreground">Mokams: {clientMokams.join(", ")}</p>
                  )}
                </div>
                <div className="relative z-10 flex items-center gap-1 max-md:-mr-2 [&>a_svg]:size-5">
                  <CallButton phone={client.clientPhoneNumber} variant="ghost" iconOnly />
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

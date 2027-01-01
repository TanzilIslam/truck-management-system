"use client";

import { useState, type ReactNode } from "react";

import { AddressField } from "@/components/address-field";
import { FormDialog } from "@/components/form-dialog";
import { MultiPick } from "@/components/multi-pick";
import { SearchMultiSelect } from "@/components/search-select";
import { TextField } from "@/components/text-field";
import type { FieldErrors } from "@/lib/form-schema";
import { DIVISIONS } from "@/lib/geo";
import { saveClient } from "@/server/client-actions";
import type { ClientItem } from "@/server/clients";
import type { MokamItem } from "@/server/mokams";

function ClientFields({
  client,
  mokams,
  errors,
}: {
  client?: ClientItem;
  mokams: MokamItem[];
  errors: FieldErrors;
}) {
  const [address, setAddress] = useState(client?.clientAddress ?? "");

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <TextField name="clientName" label="Client name" errors={errors} defaultValue={client?.clientName} />
        <TextField name="clientPhoneNumber" label="Phone" type="tel" errors={errors} defaultValue={client?.clientPhoneNumber ?? ""} />
      </div>
      <SearchMultiSelect
        name="rotation"
        label="Rotation"
        options={DIVISIONS.map((d) => ({ value: d, label: d }))}
        defaultValue={client?.rotation}
      />
      <MultiPick
        name="mokamIds"
        label="Mokams"
        options={mokams.map((m) => ({ value: m.id, label: m.name ?? "Unnamed mokam" }))}
        selected={client?.mokamIds}
        selectedFirst
        emptyText="No mokams yet."
      />
      <AddressField name="clientAddress" value={address} onChange={setAddress} />
    </>
  );
}

export function ClientDialog({
  client,
  mokams,
  trigger,
}: {
  client?: ClientItem;
  mokams: MokamItem[];
  trigger: ReactNode;
}) {
  return (
    <FormDialog
      trigger={trigger}
      title={client ? "Edit client" : "Add client"}
      action={(formData) => saveClient(client?.id ?? null, formData)}
    >
      {(errors) => <ClientFields client={client} mokams={mokams} errors={errors} />}
    </FormDialog>
  );
}

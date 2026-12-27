"use client";

import type { ReactNode } from "react";

import { CheckboxGroup } from "@/components/checkbox-group";
import { FormDialog } from "@/components/form-dialog";
import { TextField } from "@/components/text-field";
import { DIVISIONS } from "@/lib/geo";
import { saveClient } from "@/server/client-actions";
import type { ClientItem } from "@/server/clients";
import type { MokamItem } from "@/server/mokams";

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
      {(errors) => (
        <>
          <TextField name="clientName" label="Name" errors={errors} defaultValue={client?.clientName} />
          <TextField name="clientPhoneNumber" label="Phone" type="tel" errors={errors} defaultValue={client?.clientPhoneNumber ?? ""} />
          <TextField name="clientAddress" label="Address" errors={errors} defaultValue={client?.clientAddress ?? ""} />
          <CheckboxGroup
            name="rotation"
            legend="Rotation (where this client sends goods)"
            options={DIVISIONS.map((d) => ({ value: d, label: d }))}
            selected={client?.rotation}
          />
          <CheckboxGroup
            name="mokamIds"
            legend="Mokams"
            options={mokams.map((m) => ({ value: m.id, label: m.name ?? "Unnamed mokam" }))}
            selected={client?.mokamIds}
            emptyText="No mokams yet."
          />
        </>
      )}
    </FormDialog>
  );
}

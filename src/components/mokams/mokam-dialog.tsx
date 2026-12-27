"use client";

import { useState, type ReactNode } from "react";

import { CheckboxGroup } from "@/components/checkbox-group";
import { FormDialog } from "@/components/form-dialog";
import { PlaceFields } from "@/components/place-fields";
import { TextField } from "@/components/text-field";
import type { FieldErrors } from "@/lib/form-schema";
import { saveMokam } from "@/server/mokam-actions";
import type { MokamItem } from "@/server/mokams";
import type { ProductItem } from "@/server/products";

function MokamFields({
  mokam,
  products,
  errors,
}: {
  mokam?: MokamItem;
  products: ProductItem[];
  errors: FieldErrors;
}) {
  const [place, setPlace] = useState({
    division: mokam?.division ?? "",
    district: mokam?.district ?? "",
  });

  return (
    <>
      <TextField name="name" label="Name" errors={errors} defaultValue={mokam?.name ?? ""} />
      <TextField name="phone" label="Phone" type="tel" errors={errors} defaultValue={mokam?.phone ?? ""} />
      <div className="grid grid-cols-2 gap-4">
        <PlaceFields
          divisionName="division"
          districtName="district"
          value={place}
          onChange={setPlace}
        />
      </div>
      <TextField name="address" label="Address" errors={errors} defaultValue={mokam?.address ?? ""} />
      <CheckboxGroup
        name="productIds"
        legend="Products"
        options={products.map((p) => ({ value: p.id, label: p.productName }))}
        selected={mokam?.productIds}
        emptyText="Add products first, on the Products page."
      />
    </>
  );
}

export function MokamDialog({
  mokam,
  products,
  trigger,
}: {
  mokam?: MokamItem;
  products: ProductItem[];
  trigger: ReactNode;
}) {
  return (
    <FormDialog
      trigger={trigger}
      title={mokam ? "Edit mokam" : "Add mokam"}
      action={(formData) => saveMokam(mokam?.id ?? null, formData)}
    >
      {(errors) => <MokamFields mokam={mokam} products={products} errors={errors} />}
    </FormDialog>
  );
}

"use client";

import { useState, type ReactNode } from "react";

import { AddressField } from "@/components/address-field";
import { FormDialog } from "@/components/form-dialog";
import { PlacePicker } from "@/components/place-picker";
import { SearchMultiSelect } from "@/components/search-select";
import { TextField } from "@/components/text-field";
import type { FieldErrors } from "@/lib/form-schema";
import { deleteMokam, saveMokam } from "@/server/mokam-actions";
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
  const [address, setAddress] = useState(mokam?.address ?? "");

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <TextField name="name" label="Mokam name" errors={errors} defaultValue={mokam?.name ?? ""} />
        <TextField name="phone" label="Phone" type="tel" errors={errors} defaultValue={mokam?.phone ?? ""} />
      </div>
      <PlacePicker
        divisionName="division"
        districtName="district"
        value={place}
        onChange={setPlace}
      />
      <SearchMultiSelect
        name="productIds"
        label="Products"
        options={products.map((p) => ({ value: p.id, label: p.productName }))}
        defaultValue={mokam?.productIds}
        emptyText="Add products first, on the Products page."
      />
      <AddressField name="address" value={address} onChange={setAddress} />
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
      remove={
        mokam && {
          name: mokam.name ?? "Unnamed mokam",
          description: "It is also removed from any client that uses it. This can't be undone.",
          action: () => deleteMokam(mokam.id),
        }
      }
    >
      {(errors) => <MokamFields mokam={mokam} products={products} errors={errors} />}
    </FormDialog>
  );
}

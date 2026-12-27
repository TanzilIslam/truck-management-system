"use client";

import type { ReactNode } from "react";

import { FormDialog } from "@/components/form-dialog";
import { TextField } from "@/components/text-field";
import { saveProduct } from "@/server/product-actions";
import type { ProductItem } from "@/server/products";

export function ProductDialog({
  product,
  trigger,
}: {
  product?: ProductItem;
  trigger: ReactNode;
}) {
  return (
    <FormDialog
      trigger={trigger}
      title={product ? "Edit product" : "Add product"}
      action={(formData) => saveProduct(product?.id ?? null, formData)}
    >
      {(errors) => (
        <TextField
          name="productName"
          label="Product name"
          errors={errors}
          defaultValue={product?.productName}
        />
      )}
    </FormDialog>
  );
}

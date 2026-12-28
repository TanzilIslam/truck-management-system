"use client";

import type { ReactNode } from "react";

import { FormDialog } from "@/components/form-dialog";
import { TextField } from "@/components/text-field";
import { plural } from "@/lib/plural";
import { deleteProduct, saveProduct } from "@/server/product-actions";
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
      remove={
        product && {
          name: product.productName,
          description:
            product.chalanCount > 0
              ? `${plural(product.chalanCount, "chalan")} will no longer show this product. This can't be undone.`
              : "This can't be undone.",
          action: () => deleteProduct(product.id),
        }
      }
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

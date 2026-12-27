"use client";

import { ProductDialog } from "@/components/products/product-dialog";
import { RowActions } from "@/components/row-actions";
import { plural } from "@/lib/plural";
import { deleteProduct } from "@/server/product-actions";
import type { ProductItem } from "@/server/products";

export function ProductList({ products }: { products: ProductItem[] }) {
  return (
    <ul className="divide-y rounded-xl border bg-card">
      {products.map((product) => (
        <li key={product.id} className="flex items-center justify-between gap-3 px-4 py-2">
          <div className="text-sm">
            <p className="font-medium">{product.productName}</p>
            <p className="text-muted-foreground">{plural(product.chalanCount, "chalan")}</p>
          </div>
          <RowActions
            name={product.productName}
            edit={(trigger) => <ProductDialog product={product} trigger={trigger} />}
            deleteDescription={
              product.chalanCount > 0
                ? `${plural(product.chalanCount, "chalan")} will no longer show this product. This can't be undone.`
                : "This can't be undone."
            }
            onDelete={() => deleteProduct(product.id)}
          />
        </li>
      ))}
    </ul>
  );
}

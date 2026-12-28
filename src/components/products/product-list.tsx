"use client";

import { useState } from "react";

import { EmptyList } from "@/components/empty-list";
import { ListHeader } from "@/components/list-header";
import { ProductDialog } from "@/components/products/product-dialog";
import { RowButton } from "@/components/row-link";
import { plural } from "@/lib/plural";
import { matchesSearch } from "@/lib/search";
import type { ProductItem } from "@/server/products";

export function ProductList({ products }: { products: ProductItem[] }) {
  const [search, setSearch] = useState("");
  const visible = products.filter((product) => matchesSearch(search, [product.productName]));

  return (
    <div className="space-y-4">
      <ListHeader
        title="Products"
        count={products.length}
        placeholder="Product name"
        search={search}
        onSearch={setSearch}
        addLabel="Add product"
        add={(trigger) => <ProductDialog trigger={trigger} />}
      />
      {visible.length === 0 && (
        <EmptyList title={products.length === 0 ? "No products yet" : "No products found"} />
      )}
      {visible.length > 0 && (
        <ul className="divide-y rounded-xl border bg-card">
          {visible.map((product) => (
            <li
              key={product.id}
              className="relative flex min-h-11 items-center justify-between gap-3 px-4 py-2 text-sm max-md:px-3"
            >
              <ProductDialog
                product={product}
                trigger={
                  <RowButton aria-label={`Edit ${product.productName}`}>
                    {product.productName}
                  </RowButton>
                }
              />
              {product.chalanCount > 0 && (
                <span className="shrink-0 text-muted-foreground">
                  {plural(product.chalanCount, "chalan")}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

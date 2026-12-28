"use client";

import { useState } from "react";

import { EmptyList } from "@/components/empty-list";
import { ListHeader } from "@/components/list-header";
import { MokamDialog } from "@/components/mokams/mokam-dialog";
import { CallButton, PhoneLink } from "@/components/phone-link";
import { RowButton } from "@/components/row-link";
import { formatPlace } from "@/lib/place";
import { matchesSearch } from "@/lib/search";
import type { MokamItem } from "@/server/mokams";
import type { ProductItem } from "@/server/products";

export function MokamList({
  mokams,
  products,
}: {
  mokams: MokamItem[];
  products: ProductItem[];
}) {
  const [search, setSearch] = useState("");
  const productNames = new Map(products.map((p) => [p.id, p.productName]));
  const visible = mokams
    .map((mokam) => ({
      mokam,
      name: mokam.name ?? "Unnamed mokam",
      summary: [
        [mokam.address, formatPlace(mokam)].filter(Boolean).join(", "),
        mokam.productIds
          .map((id) => productNames.get(id))
          .filter(Boolean)
          .join(", "),
      ]
        .filter(Boolean)
        .join(" · "),
    }))
    .filter(({ mokam, name, summary }) => matchesSearch(search, [name, mokam.phone, summary]));

  return (
    <div className="space-y-4">
      <ListHeader
        title="Mokams"
        count={mokams.length}
        placeholder="Name, phone, place or product"
        search={search}
        onSearch={setSearch}
        addLabel="Add mokam"
        add={(trigger) => <MokamDialog products={products} trigger={trigger} />}
      />
      {visible.length === 0 && (
        <EmptyList title={mokams.length === 0 ? "No mokams yet" : "No mokams found"} />
      )}
      {visible.length > 0 && (
        <ul className="divide-y rounded-xl border bg-card">
          {visible.map(({ mokam, name, summary }) => (
            <li
              key={mokam.id}
              className="relative flex min-h-14 items-center gap-3 px-4 py-2 text-sm max-md:px-3"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <MokamDialog
                  mokam={mokam}
                  products={products}
                  trigger={<RowButton aria-label={`Edit ${name}`}>{name}</RowButton>}
                />
                {summary && <p className="line-clamp-2 text-muted-foreground">{summary}</p>}
              </div>
              <div className="relative z-10 max-md:hidden">
                <PhoneLink phone={mokam.phone} />
              </div>
              <div className="relative z-10 -mr-2 md:hidden [&>a_svg]:size-5">
                <CallButton phone={mokam.phone} variant="ghost" iconOnly />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { MokamDialog } from "@/components/mokams/mokam-dialog";
import { PhoneLink } from "@/components/phone-link";
import { RowActions } from "@/components/row-actions";
import { formatPlace } from "@/lib/place";
import { deleteMokam } from "@/server/mokam-actions";
import type { MokamItem } from "@/server/mokams";
import type { ProductItem } from "@/server/products";

export function MokamList({
  mokams,
  products,
}: {
  mokams: MokamItem[];
  products: ProductItem[];
}) {
  const productNames = new Map(products.map((p) => [p.id, p.productName]));

  return (
    <ul className="divide-y rounded-xl border bg-card">
      {mokams.map((mokam) => {
        const name = mokam.name ?? "Unnamed mokam";
        const address = [mokam.address, formatPlace(mokam)].filter(Boolean).join(", ");
        const sells = mokam.productIds.map((id) => productNames.get(id)).filter(Boolean);
        return (
          <li key={mokam.id} className="flex items-start justify-between gap-3 p-4 max-md:p-3">
            <div className="space-y-1 text-sm">
              <p className="text-base font-medium">{name}</p>
              <PhoneLink phone={mokam.phone} />
              {address && <p className="text-muted-foreground">{address}</p>}
              {sells.length > 0 && <p>{sells.join(", ")}</p>}
            </div>
            <RowActions
              name={name}
              edit={(trigger) => (
                <MokamDialog mokam={mokam} products={products} trigger={trigger} />
              )}
              deleteDescription="It is also removed from any client that uses it. This can't be undone."
              onDelete={() => deleteMokam(mokam.id)}
            />
          </li>
        );
      })}
    </ul>
  );
}

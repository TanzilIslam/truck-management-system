import type { ReactNode } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type DetailRow = [label: string, value: ReactNode];

/** Empty rows are left out, as they only make a small screen longer. */
export function DetailsList({ rows, className }: { rows: DetailRow[]; className?: string }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2 text-sm",
        className,
      )}
    >
      {rows
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words [&>a]:inline-flex [&>a]:items-center [&>a]:font-medium [&>a]:underline [&>a]:underline-offset-4 pointer-coarse:[&>a]:min-h-8">
              {value}
            </dd>
          </div>
        ))}
    </dl>
  );
}

export function DetailsCard({ title, rows }: { title: string; rows: DetailRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.some(([, value]) => value) ? (
          <DetailsList rows={rows} />
        ) : (
          <p className="text-sm text-muted-foreground">Nothing added yet.</p>
        )}
      </CardContent>
    </Card>
  );
}

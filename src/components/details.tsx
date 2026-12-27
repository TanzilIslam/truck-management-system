import type { ReactNode } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DetailsCard({
  title,
  rows,
}: {
  title: string;
  rows: [label: string, value: ReactNode][];
}) {
  // Empty rows only make a small screen longer.
  const filled = rows.filter(([, value]) => value);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {filled.length === 0 && (
          <p className="text-sm text-muted-foreground">Nothing added yet.</p>
        )}
        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2 text-sm">
          {filled.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words [&>a]:inline-flex [&>a]:items-center [&>a]:font-medium [&>a]:underline [&>a]:underline-offset-4 pointer-coarse:[&>a]:min-h-8">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

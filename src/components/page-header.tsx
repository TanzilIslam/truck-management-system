import type { ReactNode } from "react";

export function PageHeader({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-lg md:text-xl font-semibold">
        {title}
        {count !== undefined && (
          <span className="font-normal text-muted-foreground"> ({count})</span>
        )}
      </h1>
      {children}
    </div>
  );
}

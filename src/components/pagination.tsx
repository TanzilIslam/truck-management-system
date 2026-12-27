import Link from "next/link";

import { Button } from "@/components/ui/button";

export function Pagination({
  pathname,
  query,
  page,
  pageCount,
}: {
  pathname: string;
  query: Record<string, string | string[] | undefined>;
  page: number;
  pageCount: number;
}) {
  if (pageCount <= 1) return null;
  const linkTo = (target: number) => ({ pathname, query: { ...query, page: target } });

  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-4 text-sm">
      {page > 1 && (
        <Button variant="outline" asChild>
          <Link href={linkTo(page - 1)}>Previous</Link>
        </Button>
      )}
      <span>
        Page {page} of {pageCount}
      </span>
      {page < pageCount && (
        <Button variant="outline" asChild>
          <Link href={linkTo(page + 1)}>Next</Link>
        </Button>
      )}
    </nav>
  );
}

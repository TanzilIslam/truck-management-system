import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The title of a list row. On phones the whole row opens it, so the row must
 * be `relative`, and its other buttons and links need `relative z-10`.
 */
export function RowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      data-slot="row-link"
      className="text-base font-medium hover:underline max-md:after:absolute max-md:after:inset-0"
    >
      {children}
    </Link>
  );
}

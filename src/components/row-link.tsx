import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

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

/** Like RowLink, for a row that opens a popup. The whole row opens it on every screen. */
export function RowButton(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="row-link"
      className="min-w-0 cursor-pointer text-left text-base font-medium break-words outline-none after:absolute after:inset-0 hover:underline focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
      {...props}
    />
  );
}

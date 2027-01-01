"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/** One row of buttons, to swipe left and right on phones. */
export function SwipeRow({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const row = useRef<HTMLDivElement>(null);

  // A saved choice can be outside the screen.
  useEffect(() => {
    const selected = row.current?.querySelector<HTMLElement>(
      "[aria-pressed=true]",
    );
    if (row.current && selected) {
      row.current.scrollLeft =
        selected.offsetLeft - (row.current.clientWidth - selected.offsetWidth) / 2;
    }
  }, []);

  return (
    <div
      ref={row}
      role="group"
      aria-label={label}
      className={cn(
        "relative -my-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] md:flex-wrap",
        className,
      )}
    >
      {children}
    </div>
  );
}

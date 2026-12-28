"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * One row of buttons, to swipe left and right on phones. It has the width of a
 * card, so the last button is cut off and shows that there are more.
 */
export function SwipeRow({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);

  // A saved choice can be outside the screen.
  useEffect(() => {
    const selected = row.current?.querySelector<HTMLElement>(
      "[aria-pressed=true], label:has(:checked)",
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
      className="relative -my-1 flex gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] max-md:-mx-3 max-md:px-3 md:flex-wrap"
    >
      {children}
    </div>
  );
}

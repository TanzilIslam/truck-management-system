"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * One row of buttons, to swipe left and right on phones. It reaches the edge of
 * the card or popup, so the last button is cut off and shows that there are more.
 */
export function SwipeRow({
  label,
  showLabel,
  className,
  children,
}: {
  label: string;
  /** Puts the label in front, for buttons that don't explain themselves. */
  showLabel?: boolean;
  className?: string;
  children: ReactNode;
}) {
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
    <div className="flex min-w-0 items-center gap-2">
      {showLabel && (
        <span aria-hidden className="shrink-0 text-sm text-muted-foreground">
          {label}
        </span>
      )}
      <div
        ref={row}
        role="group"
        aria-label={label}
        className={cn(
          "relative -my-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] max-md:-mr-3 max-md:pr-3 max-md:in-data-[slot=dialog-content]:-mr-4 max-md:in-data-[slot=dialog-content]:pr-4 md:flex-wrap",
          !showLabel &&
            "max-md:-ml-3 max-md:pl-3 max-md:in-data-[slot=dialog-content]:-ml-4 max-md:in-data-[slot=dialog-content]:pl-4",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

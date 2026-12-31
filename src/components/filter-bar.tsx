"use client";

import { CheckIcon, FunnelXIcon, SlidersHorizontalIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/**
 * Filters shown in a row, or behind a button on phones. The filters can be on
 * the page twice, so they must not have fixed ids.
 */
export function FilterBar({
  search,
  activeCount,
  onClear,
  pending,
  action,
  below,
  popup,
  popupFooter,
  children,
}: {
  search?: ReactNode;
  activeCount: number;
  onClear: () => void;
  pending: boolean;
  /** Shown after the filters button on phones. */
  action?: ReactNode;
  /** Stays in view on phones, together with the search. */
  below?: ReactNode;
  /** What the popup on phones shows, when that is not the same as the row. */
  popup?: ReactNode;
  /** On the left of the buttons in the popup. */
  popupFooter?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className="md:space-y-3 max-md:sticky max-md:top-0 max-md:z-20 max-md:-mx-4 max-md:-mt-2 max-md:mb-2 max-md:bg-background max-md:px-4 max-md:py-2"
      aria-busy={pending}
    >
      <div className="flex items-center gap-2 *:data-[slot=button]:shrink-0 empty:hidden">
        {search}
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              size={search ? "icon" : "default"}
              className="relative max-md:only:w-full md:hidden"
            >
              <SlidersHorizontalIcon />
              {/* Next to a search there is only room for the icon. */}
              <span className={search ? "sr-only" : undefined}>
                Filters{activeCount > 0 && ` (${activeCount})`}
              </span>
              {search && activeCount > 0 && (
                <span
                  aria-hidden
                  className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground"
                >
                  {activeCount}
                </span>
              )}
            </Button>
          </DialogTrigger>
          <DialogContent aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Filters</DialogTitle>
            </DialogHeader>
            {popup ?? <div className="grid grid-cols-2 gap-3">{children}</div>}
            <DialogFooter className="justify-end">
              {popupFooter}
              <Button
                variant="outline"
                size="icon-lg"
                className="w-12 flex-none! pointer-coarse:w-12"
                aria-label="Clear filters"
                title="Clear filters"
                disabled={activeCount === 0}
                onClick={onClear}
              >
                <FunnelXIcon />
              </Button>
              <DialogClose asChild>
                <Button
                  size="icon-lg"
                  className="w-12 flex-none! pointer-coarse:w-12"
                  aria-label="Show results"
                  title="Show results"
                >
                  <CheckIcon />
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {action}
      </div>
      <div className="hidden grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] items-end gap-2 md:grid">
        {children}
        <Button variant="ghost" className="justify-self-start" onClick={onClear}>
          Clear
        </Button>
      </div>
      {below}
    </div>
  );
}

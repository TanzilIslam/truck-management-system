"use client";

import { SlidersHorizontalIcon } from "lucide-react";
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
  below,
  children,
}: {
  search?: ReactNode;
  activeCount: number;
  onClear: () => void;
  pending: boolean;
  /** Stays in view on phones, together with the search. */
  below?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className="md:space-y-3 max-md:sticky max-md:top-0 max-md:z-20 max-md:-mx-4 max-md:-mt-2 max-md:mb-2 max-md:bg-background max-md:px-4 max-md:py-2"
      aria-busy={pending}
    >
      <div className="flex gap-2 empty:hidden">
        {search}
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="max-md:only:w-full md:hidden">
              <SlidersHorizontalIcon />
              Filters{activeCount > 0 && ` (${activeCount})`}
            </Button>
          </DialogTrigger>
          <DialogContent aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Filters</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3">{children}</div>
            <DialogFooter>
              <Button variant="outline" onClick={onClear}>
                Clear
              </Button>
              <DialogClose asChild>
                <Button>Show results</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <div className="hidden grid-cols-4 items-end gap-2 md:grid">
        {children}
        <Button variant="ghost" className="justify-self-start" onClick={onClear}>
          Clear
        </Button>
      </div>
      {below}
    </div>
  );
}

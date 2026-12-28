"use client";

import { useState, type ReactNode } from "react";

import { CallHistory } from "@/components/trucks/call-history";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getCalls } from "@/server/truck-actions";

type Calls = Awaited<ReturnType<typeof getCalls>>;

/** All calls to a driver, loaded when the last one is tapped in a list. */
export function CallsDialog({
  truckId,
  title,
  children,
}: {
  truckId: string;
  title: string;
  children: ReactNode;
}) {
  const [calls, setCalls] = useState<Calls | null>(null);
  const [failed, setFailed] = useState(false);

  async function onOpenChange(open: boolean) {
    if (!open) return;
    setCalls(null);
    setFailed(false);
    try {
      setCalls(await getCalls(truckId));
    } catch {
      setFailed(true);
    }
  }

  return (
    <Dialog onOpenChange={onOpenChange}>
      <DialogTrigger
        aria-label={`All calls to ${title}`}
        className="relative z-10 space-y-1 rounded-sm outline-none after:absolute after:-inset-x-2 after:-inset-y-1 focus-visible:ring-3 focus-visible:ring-ring/50 max-md:text-right md:text-left"
      >
        {children}
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="pr-10 break-words">
            {title}
            {calls && (
              <span className="font-normal text-muted-foreground">
                {calls.length === 1 ? " (1 call)" : ` (${calls.length} calls)`}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>
        {calls ? (
          <CallHistory calls={calls} readOnly />
        ) : (
          <p role="status" className="text-muted-foreground">
            {failed ? "Could not load the calls. Please try again." : "Loading…"}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

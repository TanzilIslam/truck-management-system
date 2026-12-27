"use client";

import { useState } from "react";

import { LogCallForm } from "@/components/trucks/log-call-dialog";
import { Dialog } from "@/components/ui/dialog";
import { writeCookie } from "@/lib/truck-search";
import type { OpenCall } from "@/server/truck-search";

/** Asks again about a call that was not logged before the browser closed. */
export function UnfinishedCall({ initialCall }: { initialCall: OpenCall | null }) {
  // Only the first value counts. Later ones are calls with their own popup.
  const [call, setCall] = useState(initialCall);
  if (!call) return null;

  function close() {
    writeCookie("openCall", "");
    setCall(null);
  }

  return (
    <Dialog open onOpenChange={close}>
      <LogCallForm {...call} onDone={close} />
    </Dialog>
  );
}

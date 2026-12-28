"use client";

import { Trash2Icon } from "lucide-react";
import { useState } from "react";

import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";
import type { truckCalls } from "@/db/schema";
import { formatCallTime, formatDayShort } from "@/lib/dates";
import { formatPlace } from "@/lib/place";
import { cn } from "@/lib/utils";
import { deleteCall } from "@/server/truck-actions";

type Call = typeof truckCalls.$inferSelect;

/** One line per call, and a second one for the arrival and the note. */
function CallText({ call }: { call: Call }) {
  const place = formatPlace(call);
  const extra = [
    call.arrivesOn && `Coming to Bhola on ${formatDayShort(call.arrivesOn)}`,
    call.note,
  ].filter(Boolean);
  const first = place || extra.shift() || "Location not shared";
  return (
    <>
      <span className="block">
        <span className="font-medium">{formatCallTime(call.calledAt)}</span>
        {" · "}
        <span className={cn(!place && "text-muted-foreground")}>{first}</span>
      </span>
      {extra.length > 0 && (
        <span className="block text-muted-foreground">{extra.join(" · ")}</span>
      )}
    </>
  );
}

export function CallHistory({
  calls,
  readOnly,
  limit,
}: {
  calls: Call[];
  readOnly?: boolean;
  /** Shows only the last ones, with a button for the rest. */
  limit?: number;
}) {
  const [showAll, setShowAll] = useState(false);
  // Delete is one tap away, so that it isn't tapped by mistake.
  const [openId, setOpenId] = useState<Call["id"] | null>(null);

  if (calls.length === 0) {
    return <p className="text-sm text-muted-foreground">No calls yet.</p>;
  }
  const shown = limit && !showAll ? calls.slice(0, limit) : calls;

  return (
    <>
      <ul className="max-h-96 divide-y overflow-y-auto text-sm">
        {shown.map((call) =>
          readOnly ? (
            <li key={call.id} className="py-2">
              <CallText call={call} />
            </li>
          ) : (
            <li key={call.id} className="flex items-center gap-2">
              <button
                type="button"
                aria-expanded={openId === call.id}
                onClick={() => setOpenId(openId === call.id ? null : call.id)}
                className="min-w-0 flex-1 rounded-md py-2 text-left break-words outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
              >
                <CallText call={call} />
              </button>
              {openId === call.id && (
                <ConfirmDelete
                  title="Delete this call?"
                  description={`The call on ${formatCallTime(call.calledAt)} will be removed.`}
                  onConfirm={() => deleteCall(call.id)}
                  trigger={
                    <Button variant="destructive" size="icon-sm" aria-label="Delete call">
                      <Trash2Icon />
                    </Button>
                  }
                />
              )}
            </li>
          ),
        )}
      </ul>
      {shown.length < calls.length && (
        <Button
          variant="outline"
          size="sm"
          className="mt-1 w-full"
          onClick={() => setShowAll(true)}
        >
          Show all {calls.length} calls
        </Button>
      )}
    </>
  );
}

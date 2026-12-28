"use client";

import { Trash2Icon } from "lucide-react";

import { ConfirmDelete } from "@/components/confirm-delete";
import { Button } from "@/components/ui/button";
import type { truckCalls } from "@/db/schema";
import { formatDateTime, formatDay } from "@/lib/dates";
import { formatPlace } from "@/lib/place";
import { deleteCall } from "@/server/truck-actions";

export function CallHistory({
  calls,
  readOnly,
}: {
  calls: (typeof truckCalls.$inferSelect)[];
  readOnly?: boolean;
}) {
  if (calls.length === 0) {
    return <p className="text-sm text-muted-foreground">No calls yet.</p>;
  }
  return (
    <ul className="max-h-96 divide-y overflow-y-auto">
      {calls.map((call) => (
        <li key={call.id} className="flex items-start justify-between gap-2 py-2 text-sm">
          <div>
            <p className="font-medium">{formatDateTime(call.calledAt)}</p>
            <p className={call.division || call.area ? undefined : "text-muted-foreground"}>
              {formatPlace(call) || "Location not shared"}
            </p>
            {call.arrivesOn && <p>Coming to Bhola on {formatDay(call.arrivesOn)}</p>}
            {call.note && <p className="text-muted-foreground">{call.note}</p>}
          </div>
          {!readOnly && (
            <ConfirmDelete
              title="Delete this call?"
              description={`The call on ${formatDateTime(call.calledAt)} will be removed.`}
              onConfirm={() => deleteCall(call.id)}
              trigger={
                <Button variant="ghost" size="icon-sm" aria-label="Delete call">
                  <Trash2Icon />
                </Button>
              }
            />
          )}
        </li>
      ))}
    </ul>
  );
}

import { CallsDialog } from "@/components/trucks/calls-dialog";
import { CallStatusBadge } from "@/components/trucks/call-status-badge";
import type { CallStatus } from "@/lib/call-status";
import { formatDaysAgo } from "@/lib/dates";
import { cn } from "@/lib/utils";

type Call = {
  calledAt: Date;
  division: string | null;
  district: string | null;
  area: string | null;
  arrivesOn: string | null;
  note: string | null;
};

/** Two lines on phones, beside the two lines about the truck. */
export function LastCall({
  truckId,
  title,
  call,
  status,
  hideStatus,
}: {
  truckId: string;
  title: string;
  call: Call | null;
  status: CallStatus;
  /** For a list where the status says nothing new. */
  hideStatus?: boolean;
}) {
  const place = call && [call.area, call.district ?? call.division].filter(Boolean).join(", ");
  return (
    <div className="space-y-1 text-sm">
      {!hideStatus && (
        <div className="flex max-md:h-6 max-md:items-center max-md:justify-end">
          <CallStatusBadge status={status} call={call} />
        </div>
      )}
      {call ? (
        <CallsDialog truckId={truckId} title={title}>
          <span
            className={cn(
              "underline decoration-muted-foreground/60 underline-offset-4",
              hideStatus && "block max-md:leading-6",
            )}
          >
            {formatDaysAgo(call.calledAt)}
          </span>
          {place && !hideStatus && " · "}
          {place && <span className={cn("font-medium", hideStatus && "block")}>{place}</span>}
        </CallsDialog>
      ) : (
        <p className={cn("text-muted-foreground", hideStatus && "max-md:leading-6")}>
          Never called
        </p>
      )}
      {call?.note && <p className="text-muted-foreground max-md:hidden">{call.note}</p>}
    </div>
  );
}

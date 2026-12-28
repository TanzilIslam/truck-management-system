import { CallsDialog } from "@/components/trucks/calls-dialog";
import { CallStatusBadge } from "@/components/trucks/call-status-badge";
import type { CallStatus } from "@/lib/call-status";
import { formatDaysAgo } from "@/lib/dates";

type Call = {
  calledAt: Date;
  division: string | null;
  district: string | null;
  area: string | null;
  arrivesOn: string | null;
  note: string | null;
};

export function LastCall({
  truckId,
  title,
  call,
  status,
}: {
  truckId: string;
  title: string;
  call: Call | null;
  status: CallStatus;
}) {
  const place = call && [call.area, call.district ?? call.division].filter(Boolean).join(", ");
  return (
    <div className="space-y-1 text-sm">
      <CallStatusBadge status={status} call={call} />
      {call ? (
        <CallsDialog truckId={truckId} title={title}>
          <span className="block underline decoration-muted-foreground/60 underline-offset-4">
            {formatDaysAgo(call.calledAt)}
          </span>
          {place && <span className="block font-medium">{place}</span>}
        </CallsDialog>
      ) : (
        <p className="text-muted-foreground">Never called</p>
      )}
      {call?.note && <p className="text-muted-foreground">{call.note}</p>}
    </div>
  );
}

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

export function LastCall({ call, status }: { call: Call | null; status: CallStatus }) {
  const place = call && [call.area, call.district ?? call.division].filter(Boolean).join(", ");
  return (
    <div className="space-y-1 text-sm">
      <CallStatusBadge status={status} call={call} />
      {call ? (
        <p>{formatDaysAgo(call.calledAt)}</p>
      ) : (
        <p className="text-muted-foreground">Never called</p>
      )}
      {place && <p className="font-medium">{place}</p>}
      {call?.note && <p className="text-muted-foreground">{call.note}</p>}
    </div>
  );
}

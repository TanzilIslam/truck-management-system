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
  return (
    <div className="space-y-1 text-sm">
      <CallStatusBadge status={status} call={call} />
      {call ? (
        <p>
          {[formatDaysAgo(call.calledAt), call.area, call.district ?? call.division].filter(Boolean).join(" · ")}
        </p>
      ) : (
        <p className="text-muted-foreground">Never called</p>
      )}
      {call?.note && <p className="text-muted-foreground">{call.note}</p>}
    </div>
  );
}

import { CallStatusBadge } from "@/components/trucks/call-status-badge";
import type { CallStatus } from "@/lib/call-status";
import { formatDaysAgo } from "@/lib/dates";
import { formatPlace } from "@/lib/place";

type Call = {
  calledAt: Date;
  division: string | null;
  district: string | null;
  area: string | null;
  note: string | null;
};

export function LastCall({ call, status }: { call: Call | null; status: CallStatus }) {
  return (
    <div className="space-y-1 text-sm">
      <CallStatusBadge status={status} />
      {call ? (
        <p>
          {[formatDaysAgo(call.calledAt), formatPlace(call)].filter(Boolean).join(" · ")}
        </p>
      ) : (
        <p className="text-muted-foreground">Never called</p>
      )}
      {call?.note && <p className="text-muted-foreground">{call.note}</p>}
    </div>
  );
}

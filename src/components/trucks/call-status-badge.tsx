import { Badge } from "@/components/ui/badge";
import type { CallStatus } from "@/lib/call-status";
import { daysUntil, formatDayShort } from "@/lib/dates";

type Call = { district: string | null; arrivesOn: string | null };

const STYLES: Record<CallStatus, string> = {
  near: "bg-green-100 text-green-800",
  coming: "bg-blue-100 text-blue-800",
  good: "bg-muted text-foreground",
  unknown: "bg-amber-100 text-amber-800",
  skip: "bg-red-100 text-red-800",
};

function arrivalLabel(day: string) {
  const days = daysUntil(day);
  if (days < 0) return `Was due ${formatDayShort(day)}`;
  if (days === 0) return "Coming today";
  if (days === 1) return "Coming tomorrow";
  return `Coming ${formatDayShort(day)}`;
}

function label(status: CallStatus, call: Call | null) {
  switch (status) {
    case "near":
      return call?.district === "Bhola" ? "In Bhola" : "Near Bhola";
    case "coming":
      return call?.arrivesOn ? arrivalLabel(call.arrivesOn) : "Coming";
    case "good":
      return "Good to call";
    case "unknown":
      return "Location unknown";
    case "skip":
      return "Skip for now";
  }
}

export function CallStatusBadge({ status, call }: { status: CallStatus; call: Call | null }) {
  return <Badge className={STYLES[status]}>{label(status, call)}</Badge>;
}

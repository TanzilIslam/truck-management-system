import { Badge } from "@/components/ui/badge";
import type { CallStatus } from "@/lib/call-status";

const STYLES: Record<CallStatus, { label: string; className: string }> = {
  good: { label: "Good to call", className: "bg-green-100 text-green-800" },
  skip: { label: "Skip for now", className: "bg-red-100 text-red-800" },
  unknown: { label: "Location unknown", className: "bg-amber-100 text-amber-800" },
};

export function CallStatusBadge({ status }: { status: CallStatus }) {
  const { label, className } = STYLES[status];
  return <Badge className={className}>{label}</Badge>;
}

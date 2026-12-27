import { Badge } from "@/components/ui/badge";
import type { CHALAN_STATUSES } from "@/lib/options";

export const CHALAN_STATUS_STYLES: Record<(typeof CHALAN_STATUSES)[number], string> = {
  Pending: "bg-amber-100 text-amber-800",
  Success: "bg-green-100 text-green-800",
  Cancelled: "bg-muted text-muted-foreground",
  Failed: "bg-red-100 text-red-800",
};

export function ChalanStatusBadge({
  status,
  isDraft,
}: {
  status: (typeof CHALAN_STATUSES)[number] | null;
  isDraft: boolean;
}) {
  if (isDraft) return <Badge variant="outline">Draft</Badge>;
  if (!status) return <Badge variant="secondary">No status</Badge>;
  return <Badge className={CHALAN_STATUS_STYLES[status]}>{status}</Badge>;
}

"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { CHALAN_STATUS_STYLES, ChalanStatusBadge } from "@/components/chalans/chalan-status-badge";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { CHALAN_STATUSES } from "@/lib/options";
import { cn } from "@/lib/utils";
import { setChalanStatus } from "@/server/chalan-actions";

type Status = (typeof CHALAN_STATUSES)[number];

/** Changes the status right away. Drafts have no status until they are saved. */
export function StatusSelect({
  id,
  status,
  isDraft,
}: {
  id: number;
  status: Status | null;
  isDraft: boolean;
}) {
  const [value, setValue] = useOptimistic(status);
  const [pending, startTransition] = useTransition();

  if (isDraft) return <ChalanStatusBadge status={status} isDraft />;

  function onChange(next: Status) {
    startTransition(async () => {
      setValue(next);
      try {
        await setChalanStatus(id, next);
      } catch {
        toast.error("Could not change the status. Please try again.");
      }
    });
  }

  return (
    <NativeSelect
      aria-label="Status"
      size="sm"
      className={cn(value && CHALAN_STATUS_STYLES[value], value && "*:[select]:border-transparent")}
      value={value ?? ""}
      disabled={pending}
      onChange={(e) => onChange(e.target.value as Status)}
    >
      {!value && (
        <NativeSelectOption value="" disabled>
          No status
        </NativeSelectOption>
      )}
      {CHALAN_STATUSES.map((option) => (
        <NativeSelectOption key={option}>{option}</NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type { ChalanFilters } from "@/lib/chalan-schema";
import { CHALAN_STATUSES } from "@/lib/options";

type Values = Omit<ChalanFilters, "page">;

const EMPTY: Values = { from: null, to: null, status: "all" };

function toUrl({ from, to, status }: Values) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (status !== "all") params.set("status", status);
  const query = params.toString();
  return query ? `/chalans?${query}` : "/chalans";
}

export function ChalanFilterBar({ filters }: { filters: Values }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useOptimistic(filters);

  function apply(next: Values) {
    startTransition(() => {
      setValues(next);
      router.replace(toUrl(next), { scroll: false });
    });
  }

  return (
    <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-4" aria-busy={pending}>
      <Field>
        <FieldLabel htmlFor="from">From</FieldLabel>
        <Input
          id="from"
          type="date"
          value={values.from ?? ""}
          max={values.to ?? undefined}
          onChange={(e) => apply({ ...values, from: e.target.value || null })}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="to">To</FieldLabel>
        <Input
          id="to"
          type="date"
          value={values.to ?? ""}
          min={values.from ?? undefined}
          onChange={(e) => apply({ ...values, to: e.target.value || null })}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="status">Status</FieldLabel>
        <NativeSelect
          id="status"
          className="w-full"
          value={values.status}
          onChange={(e) =>
            apply({ ...values, status: e.target.value as Values["status"] })
          }
        >
          <NativeSelectOption value="all">All</NativeSelectOption>
          {CHALAN_STATUSES.map((status) => (
            <NativeSelectOption key={status}>{status}</NativeSelectOption>
          ))}
          <NativeSelectOption value="none">No status</NativeSelectOption>
          <NativeSelectOption value="draft">Drafts</NativeSelectOption>
        </NativeSelect>
      </Field>
      <Button variant="ghost" onClick={() => apply(EMPTY)}>
        Clear
      </Button>
    </div>
  );
}

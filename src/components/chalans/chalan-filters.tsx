"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useOptimistic, useTransition } from "react";

import { BorderLabel } from "@/components/border-label";
import { ChoiceButton } from "@/components/choice-button";
import { FilterBar } from "@/components/filter-bar";
import { SwipeRow } from "@/components/swipe-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ChalanFilters } from "@/lib/chalan-schema";
import { CHALAN_STATUSES } from "@/lib/options";

type Values = Omit<ChalanFilters, "page">;

const EMPTY: Values = { from: null, to: null, status: "all" };

const STATUSES: [value: Values["status"], label: string][] = [
  ["all", "All"],
  ...CHALAN_STATUSES.map((status): [Values["status"], string] => [status, status]),
  ["none", "No status"],
  ["draft", "Draft"],
];

function toUrl({ from, to, status }: Values) {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (status !== "all") params.set("status", status);
  const query = params.toString();
  return query ? `/chalans?${query}` : "/chalans";
}

function DateField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string | null;
  min?: string | null;
  max?: string | null;
  onChange: (value: string | null) => void;
}) {
  const id = useId();
  return (
    <div className="relative">
      <Input
        id={id}
        type="date"
        value={value ?? ""}
        min={min ?? undefined}
        max={max ?? undefined}
        onChange={(e) => onChange(e.target.value || null)}
      />
      <BorderLabel htmlFor={id}>{label}</BorderLabel>
    </div>
  );
}

export function ChalanFilterBar({ filters, total }: { filters: Values; total: number }) {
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
    <FilterBar
      pending={pending}
      // The status is always in view, so only the dates are counted.
      activeCount={[values.from, values.to].filter(Boolean).length}
      onClear={() => apply(EMPTY)}
      search={
        <SwipeRow
          label="Status"
          className="max-md:-ml-4 max-md:mr-0 max-md:pr-0 max-md:pl-4"
        >
          {STATUSES.map(([value, label]) => {
            const selected = values.status === value;
            return (
              <ChoiceButton
                key={value}
                className="px-2 pointer-coarse:h-9"
                selected={selected}
                onClick={() => apply({ ...values, status: value })}
              >
                {label}
                {selected && !pending && (
                  <span className="font-normal tabular-nums text-muted-foreground">
                    {total.toLocaleString("en")}
                  </span>
                )}
              </ChoiceButton>
            );
          })}
        </SwipeRow>
      }
      action={
        <Button size="icon" className="md:hidden" asChild>
          <Link href="/chalans/new" aria-label="Add chalan">
            <PlusIcon />
          </Link>
        </Button>
      }
    >
      <DateField
        label="From"
        value={values.from}
        max={values.to}
        onChange={(from) => apply({ ...values, from })}
      />
      <DateField
        label="To"
        value={values.to}
        min={values.from}
        onChange={(to) => apply({ ...values, to })}
      />
    </FilterBar>
  );
}

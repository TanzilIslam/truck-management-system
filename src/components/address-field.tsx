"use client";

import { Disclosure } from "@/components/disclosure";
import { Textarea } from "@/components/ui/textarea";

/** Behind an arrow, because it is rarely filled in. A saved address is previewed. */
export function AddressField({
  name,
  value,
  onChange,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Disclosure label="Address" preview={value}>
      <Textarea
        name={name}
        aria-label="Address"
        rows={2}
        maxLength={500}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </Disclosure>
  );
}

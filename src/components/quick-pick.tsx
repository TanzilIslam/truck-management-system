"use client";

import { useState, type ComponentProps } from "react";

import { SwipeRow } from "@/components/swipe-row";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const OTHER = "Other";

/** One tap for the common answers. "Other" opens a field for the rest. */
export function QuickPick({
  name,
  label,
  options,
  defaultValue = "",
  other,
  swipe,
  error,
}: {
  name: string;
  label: string;
  options: readonly string[];
  defaultValue?: string;
  /** For the field that "Other" opens. Leave it out when there is no other answer. */
  other?: ComponentProps<typeof Input>;
  /** For more options than fit on a phone. */
  swipe?: boolean;
  error?: string;
}) {
  const isOther = defaultValue !== "" && !options.includes(defaultValue);
  const [selected, setSelected] = useState(isOther ? OTHER : defaultValue);
  const showInput = other && selected === OTHER;

  const buttons = [...options, ...(other ? [OTHER] : [])].map((option) => (
    <Button
      key={option}
      type="button"
      size="sm"
      className={swipe ? "min-w-9 px-2" : "flex-auto px-1"}
      variant={selected === option ? "default" : "outline"}
      aria-pressed={selected === option}
      onClick={() => setSelected(selected === option ? "" : option)}
    >
      {option}
    </Button>
  ));

  return (
    <Field data-invalid={!!error}>
      <FieldTitle>{label}</FieldTitle>
      <div className="space-y-2">
        {swipe ? (
          <SwipeRow label={label}>{buttons}</SwipeRow>
        ) : (
          <div role="group" aria-label={label} className="flex gap-2">
            {buttons}
          </div>
        )}
        {showInput ? (
          <Input
            name={name}
            aria-label={`Other ${label.toLowerCase()}`}
            aria-invalid={!!error}
            defaultValue={isOther ? defaultValue : ""}
            autoFocus={!isOther}
            {...other}
          />
        ) : (
          <input type="hidden" name={name} value={selected} />
        )}
      </div>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

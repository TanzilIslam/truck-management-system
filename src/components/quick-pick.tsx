"use client";

import { useState, type ComponentProps } from "react";

import { ChoiceButton } from "@/components/choice-button";
import { SwipeRow } from "@/components/swipe-row";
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
    <ChoiceButton
      key={option}
      className={swipe ? "min-w-9 px-2" : "flex-auto px-1"}
      selected={selected === option}
      onClick={() => setSelected(selected === option ? "" : option)}
    >
      {option}
    </ChoiceButton>
  ));

  return (
    <Field data-invalid={!!error}>
      <FieldTitle>{label}</FieldTitle>
      <div className="flex flex-col gap-2">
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

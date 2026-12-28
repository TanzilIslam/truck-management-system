"use client";

import { useState, type ComponentProps } from "react";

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
  error,
}: {
  name: string;
  label: string;
  options: readonly string[];
  defaultValue?: string;
  /** For the field that "Other" opens. Leave it out when there is no other answer. */
  other?: ComponentProps<typeof Input>;
  error?: string;
}) {
  const isOther = defaultValue !== "" && !options.includes(defaultValue);
  const [selected, setSelected] = useState(isOther ? OTHER : defaultValue);
  const showInput = other && selected === OTHER;

  return (
    <Field data-invalid={!!error}>
      <FieldTitle>{label}</FieldTitle>
      <div role="group" aria-label={label} className="space-y-2">
        <div className="flex gap-2">
          {[...options, ...(other ? [OTHER] : [])].map((option) => (
            <Button
              key={option}
              type="button"
              size="sm"
              className="flex-auto px-1"
              variant={selected === option ? "default" : "outline"}
              aria-pressed={selected === option}
              onClick={() => setSelected(selected === option ? "" : option)}
            >
              {option}
            </Button>
          ))}
        </div>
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

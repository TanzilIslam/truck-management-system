import type { ComponentProps } from "react";

import { BorderLabel } from "@/components/border-label";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { FieldErrors } from "@/lib/form-schema";

export function TextField({
  name,
  label,
  errors,
  ...props
}: { name: string; label: string; errors: FieldErrors } & ComponentProps<typeof Input>) {
  const error = errors[name]?.[0];
  return (
    <Field data-invalid={!!error}>
      <div className="relative">
        <Input
          id={name}
          name={name}
          placeholder={label}
          aria-invalid={!!error}
          className="peer"
          {...props}
        />
        <BorderLabel htmlFor={name}>{label}</BorderLabel>
      </div>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

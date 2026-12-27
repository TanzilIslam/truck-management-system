import type { ComponentProps } from "react";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { FieldErrors } from "@/lib/form-schema";

export function TextField({
  name,
  label,
  errors,
  className,
  ...props
}: { name: string; label: string; errors: FieldErrors } & ComponentProps<typeof Input>) {
  const error = errors[name]?.[0];
  return (
    <Field className={className} data-invalid={!!error}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input id={name} name={name} aria-invalid={!!error} {...props} />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

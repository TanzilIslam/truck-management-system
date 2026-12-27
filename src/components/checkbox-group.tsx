import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** A list of checkboxes that are submitted under one name. */
export function CheckboxGroup({
  name,
  legend,
  options,
  selected = [],
  emptyText,
  className,
}: {
  name: string;
  legend: string;
  options: { value: string | number; label: string }[];
  selected?: readonly (string | number)[];
  emptyText?: string;
  className?: string;
}) {
  return (
    <FieldSet>
      <FieldLegend variant="label">{legend}</FieldLegend>
      {options.length === 0 && (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      )}
      <div className={cn("grid grid-cols-2 gap-3 pointer-coarse:gap-y-0", className)}>
        {options.map(({ value, label }) => (
          <Field key={value} orientation="horizontal">
            <Checkbox
              id={`${name}-${value}`}
              name={name}
              value={value}
              defaultChecked={selected.includes(value)}
            />
            <FieldLabel htmlFor={`${name}-${value}`} className="flex-1 font-normal pointer-coarse:py-2">
              {label}
            </FieldLabel>
          </Field>
        ))}
      </div>
    </FieldSet>
  );
}

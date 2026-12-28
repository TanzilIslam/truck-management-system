import { SwipeRow } from "@/components/swipe-row";
import { buttonVariants } from "@/components/ui/button";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { DIVISIONS } from "@/lib/geo";
import { cn } from "@/lib/utils";

/** The divisions a truck goes to. These are checkboxes that look like buttons. */
export function RotationPicker({ defaultValue = [] }: { defaultValue?: readonly string[] }) {
  return (
    // A fieldset is as wide as its content unless told otherwise.
    <FieldSet className="min-w-0">
      <FieldLegend variant="label">Rotation (where this truck goes)</FieldLegend>
      <SwipeRow label="Rotation">
        {DIVISIONS.map((division) => (
          <label
            key={division}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "relative cursor-pointer px-2 has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-checked:hover:bg-primary/90 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
            )}
          >
            <input
              type="checkbox"
              name="truckRotation"
              value={division}
              defaultChecked={defaultValue.includes(division)}
              className="sr-only"
            />
            {division}
          </label>
        ))}
      </SwipeRow>
    </FieldSet>
  );
}

import type { ComponentProps } from "react";

import { FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/**
 * A small label on the top border of a field, so it takes no space of its own.
 * An empty field shows its name as the placeholder instead. Goes after an input
 * with the "peer" class, or gets `hidden`, inside a "relative" element.
 */
export function BorderLabel({
  hidden,
  className,
  ...props
}: Omit<ComponentProps<typeof FieldLabel>, "hidden"> & { hidden?: boolean }) {
  return (
    <FieldLabel
      className={cn(
        hidden
          ? "sr-only w-px"
          : "pointer-events-none absolute -top-2 left-2 max-w-[calc(100%-1rem)] bg-card px-1 text-[11px] leading-4 font-normal whitespace-nowrap text-muted-foreground peer-placeholder-shown:sr-only group-data-[invalid=true]/field:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

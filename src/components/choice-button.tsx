import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** A form choice to tap. The selected one has a dark outline. */
export function ChoiceButton({
  selected,
  className,
  ...props
}: Omit<ComponentProps<typeof Button>, "variant" | "size"> & { selected: boolean }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-pressed={selected}
      className={cn(
        // Not red inside a field with an error.
        "text-foreground",
        selected && "border-primary inset-ring inset-ring-primary",
        className,
      )}
      {...props}
    />
  );
}

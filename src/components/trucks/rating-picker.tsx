"use client";

import { StarIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Tap a star to choose. Tapping the same star again gives 0. */
export function RatingStars({
  value,
  onChange,
  orMore,
}: {
  value: number;
  onChange: (value: number) => void;
  /** For filters, where 3 stars also finds 4 and 5. */
  orMore?: boolean;
}) {
  return (
    <div role="group" aria-label="Rating" className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <Button
          key={n}
          type="button"
          variant="ghost"
          size="icon"
          aria-label={orMore ? `${n}+ stars` : n === 1 ? "1 star" : `${n} stars`}
          aria-pressed={value === n}
          onClick={() => onChange(value === n ? 0 : n)}
        >
          <StarIcon
            className={cn(
              "size-5",
              n <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground",
            )}
          />
        </Button>
      ))}
    </div>
  );
}

export function RatingPicker({ defaultValue }: { defaultValue: number | null }) {
  const [rating, setRating] = useState(defaultValue ?? 0);
  return (
    <>
      <input type="hidden" name="rating" value={rating || ""} />
      <RatingStars value={rating} onChange={setRating} />
    </>
  );
}

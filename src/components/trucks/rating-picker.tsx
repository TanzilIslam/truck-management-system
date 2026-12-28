"use client";

import { StarIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { FieldTitle } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** Tap a star to rate. Tapping the same star again removes the rating. */
export function RatingPicker({ defaultValue }: { defaultValue: number | null }) {
  const [rating, setRating] = useState(defaultValue ?? 0);
  return (
    <div role="group" aria-label="Rating" className="flex items-center justify-between">
      <FieldTitle>Rating</FieldTitle>
      <input type="hidden" name="rating" value={rating || ""} />
      <div className="-mr-2 flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <Button
            key={n}
            type="button"
            variant="ghost"
            size="icon"
            aria-label={n === 1 ? "1 star" : `${n} stars`}
            aria-pressed={rating === n}
            onClick={() => setRating(rating === n ? 0 : n)}
          >
            <StarIcon
              className={cn(
                "size-5",
                n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground",
              )}
            />
          </Button>
        ))}
      </div>
    </div>
  );
}

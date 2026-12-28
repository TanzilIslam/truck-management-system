"use client";

import { StarIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldTitle } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** Tap a star to rate. Tapping the same star again removes the rating. */
export function RatingPicker({ defaultValue }: { defaultValue: number | null }) {
  const [rating, setRating] = useState(defaultValue ?? 0);
  return (
    <Field>
      <FieldTitle>Rating</FieldTitle>
      <input type="hidden" name="rating" value={rating || ""} />
      {/* The stars share half of the screen, so they are narrower than other icons. */}
      <div role="group" aria-label="Rating" className="-mx-1.5 flex max-w-48">
        {[1, 2, 3, 4, 5].map((n) => (
          <Button
            key={n}
            type="button"
            variant="ghost"
            size="sm"
            className="min-w-0 flex-1 px-0"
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
    </Field>
  );
}

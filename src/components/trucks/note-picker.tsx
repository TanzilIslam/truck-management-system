"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK_NOTES = ["Not answered", "Free tomorrow"];
const OTHER = "Other";

/** One tap for the common notes. Only "Other" needs typing. */
export function NotePicker() {
  const [selected, setSelected] = useState("");

  return (
    <div role="group" aria-label="Note" className="space-y-2">
      <div className="flex gap-2">
        {[...QUICK_NOTES, OTHER].map((note) => (
          <Button
            key={note}
            type="button"
            size="sm"
            className="flex-auto px-1"
            variant={selected === note ? "default" : "outline"}
            aria-pressed={selected === note}
            onClick={() => setSelected(selected === note ? "" : note)}
          >
            {note}
          </Button>
        ))}
      </div>
      {selected === OTHER ? (
        <Input name="note" aria-label="Other note" maxLength={500} autoFocus />
      ) : (
        <input type="hidden" name="note" value={selected} />
      )}
    </div>
  );
}

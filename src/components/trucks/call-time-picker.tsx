"use client";

import { CalendarIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { formatDateTimeShort, fromDateTimeInput, toDateTimeInput } from "@/lib/dates";

/** The time of the call. It is almost always right, so it is small. */
export function CallTimePicker({ calledAt }: { calledAt: number }) {
  const [value, setValue] = useState(() => toDateTimeInput(new Date(calledAt)));
  const input = useRef<HTMLInputElement>(null);
  const text = formatDateTimeShort(fromDateTimeInput(value));

  return (
    <div className="relative">
      {/* Only its calendar is used, because the field itself is too wide. */}
      <input
        ref={input}
        id="calledAt"
        name="calledAt"
        type="datetime-local"
        aria-hidden
        tabIndex={-1}
        value={value}
        onChange={(e) => e.target.value && setValue(e.target.value)}
        className="pointer-events-none absolute inset-0 -z-10 size-full opacity-0"
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Called at ${text}, change`}
        onClick={() => input.current?.showPicker()}
      >
        <CalendarIcon />
        {text}
      </Button>
    </div>
  );
}

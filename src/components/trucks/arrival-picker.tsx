"use client";

import { CalendarIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { dayFromNow, formatDay } from "@/lib/dates";

const QUICK_DAYS = [
  { text: "Today" },
  { text: "+1", label: "+1 day, tomorrow" },
  { text: "+2", label: "+2 days" },
  { text: "+3", label: "+3 days" },
];

/** One tap for the next days, or the calendar for a later date. */
export function ArrivalPicker({
  value,
  onChange,
}: {
  /** A day like "2026-01-31", or empty. */
  value: string;
  onChange: (day: string) => void;
}) {
  const [fromCalendar, setFromCalendar] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  function openCalendar() {
    input.current?.showPicker();
  }

  function onDateChange(day: string) {
    onChange(day);
    setFromCalendar(day !== "");
  }

  return (
    <div role="group" aria-label="Coming to Bhola" className="relative">
      {/* Only its calendar is used. It stays here so that the calendar isn't closed. */}
      <input
        ref={input}
        id="arrivesOn"
        name="arrivesOn"
        type="date"
        aria-hidden
        tabIndex={-1}
        min={dayFromNow(0)}
        value={value}
        onChange={(e) => onDateChange(e.target.value)}
        className="pointer-events-none absolute inset-0 -z-10 size-full opacity-0"
      />
      {fromCalendar ? (
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            className="flex-1"
            aria-label={`${formatDay(value)}, change date`}
            onClick={openCalendar}
          >
            <CalendarIcon />
            {formatDay(value)}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Remove date"
            onClick={() => onDateChange("")}
          >
            <XIcon />
          </Button>
        </div>
      ) : (
        <div className="flex gap-2">
          {QUICK_DAYS.map(({ text, label }, days) => {
            const day = dayFromNow(days);
            const selected = value === day;
            return (
              <Button
                key={text}
                type="button"
                size="sm"
                className="flex-1 px-1"
                variant={selected ? "default" : "outline"}
                aria-label={label}
                aria-pressed={selected}
                onClick={() => onChange(selected ? "" : day)}
              >
                {text}
              </Button>
            );
          })}
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Choose a date"
            onClick={openCalendar}
          >
            <CalendarIcon />
          </Button>
        </div>
      )}
    </div>
  );
}

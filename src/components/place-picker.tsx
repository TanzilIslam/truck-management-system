"use client";

import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { FieldTitle } from "@/components/ui/field";
import { HOME } from "@/lib/call-status";
import { DIVISIONS, districtsOf } from "@/lib/geo";

type Place = { division: string; district: string };

/** One row of buttons, to swipe left and right on phones. */
function ChoiceRow({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const row = useRef<HTMLDivElement>(null);

  // A saved choice can be outside the screen.
  useEffect(() => {
    const selected = row.current?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row.current && selected) {
      row.current.scrollLeft =
        selected.offsetLeft - (row.current.clientWidth - selected.offsetWidth) / 2;
    }
  }, []);

  return (
    <div
      ref={row}
      role="group"
      aria-label={label}
      className="relative -my-1 flex gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] max-md:-mx-3 max-md:px-3 md:flex-wrap"
    >
      {options.map((option) => (
        <Button
          key={option}
          type="button"
          size="sm"
          // Tight, so that the next one is partly in view and shows there are more.
          className="px-2"
          variant={value === option ? "default" : "outline"}
          aria-pressed={value === option}
          onClick={() => onChange(value === option ? "" : option)}
        >
          {option}
        </Button>
      ))}
    </div>
  );
}

/** Division buttons, and the districts of the chosen division under them. */
export function PlacePicker({
  divisionName,
  districtName,
  value,
  onChange,
}: {
  divisionName: string;
  districtName: string;
  value: Place;
  onChange: (value: Place) => void;
}) {
  // Bhola first, because it is the most common.
  const districts = [...districtsOf(value.division)].sort(
    (a, b) => Number(b === HOME.district) - Number(a === HOME.district),
  );
  // Keeps a saved district that is not on the list.
  if (value.district && !districts.includes(value.district)) districts.unshift(value.district);

  return (
    <div className="space-y-2">
      <input type="hidden" name={divisionName} value={value.division} />
      <input type="hidden" name={districtName} value={value.district} />
      <FieldTitle>Division</FieldTitle>
      <ChoiceRow
        label="Division"
        options={DIVISIONS}
        value={value.division}
        onChange={(division) => onChange({ division, district: "" })}
      />
      {districts.length > 0 && (
        <ChoiceRow
          key={value.division}
          label="District"
          options={districts}
          value={value.district}
          onChange={(district) => onChange({ ...value, district })}
        />
      )}
    </div>
  );
}

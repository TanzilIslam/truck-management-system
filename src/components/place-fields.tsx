"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { HOME } from "@/lib/call-status";
import { DIVISIONS, districtsOf } from "@/lib/geo";

type Place = { division: string; district: string };

const divisionOf = (district: string) =>
  DIVISIONS.find((division) => districtsOf(division).includes(district)) ?? "";

/** District and division menus. The district fills in the division. */
export function PlaceFields({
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
  return (
    <>
      <Field>
        <FieldLabel htmlFor={districtName}>District</FieldLabel>
        <NativeSelect
          id={districtName}
          name={districtName}
          className="w-full"
          value={value.district}
          onChange={(e) =>
            onChange({ district: e.target.value, division: divisionOf(e.target.value) })
          }
        >
          <NativeSelectOption value="">Not set</NativeSelectOption>
          {/* Keeps a saved district that is not on the list. */}
          {value.district && !divisionOf(value.district) && (
            <NativeSelectOption value={value.district}>{value.district}</NativeSelectOption>
          )}
          {/* First, because it is the most common answer. */}
          <NativeSelectOption value={HOME.district}>{HOME.district}</NativeSelectOption>
          {DIVISIONS.map((division) => (
            <NativeSelectOptGroup key={division} label={division}>
              {districtsOf(division)
                .filter((district) => district !== HOME.district)
                .map((district) => (
                  <NativeSelectOption key={district} value={district}>
                    {district}
                  </NativeSelectOption>
                ))}
            </NativeSelectOptGroup>
          ))}
        </NativeSelect>
      </Field>
      <Field>
        <FieldLabel htmlFor={divisionName}>Division</FieldLabel>
        <NativeSelect
          id={divisionName}
          name={divisionName}
          className="w-full"
          value={value.division}
          onChange={(e) => onChange({ division: e.target.value, district: "" })}
        >
          <NativeSelectOption value="">Not set</NativeSelectOption>
          {DIVISIONS.map((division) => (
            <NativeSelectOption key={division} value={division}>
              {division}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>
    </>
  );
}

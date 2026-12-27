"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { DIVISIONS, districtsOf } from "@/lib/geo";

type Place = { division: string; district: string };

/** Division and district menus. Changing the division clears the district. */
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
  const districts = districtsOf(value.division);

  return (
    <>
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
      <Field>
        <FieldLabel htmlFor={districtName}>District</FieldLabel>
        <NativeSelect
          id={districtName}
          name={districtName}
          className="w-full"
          value={value.district}
          onChange={(e) => onChange({ ...value, district: e.target.value })}
        >
          <NativeSelectOption value="">
            {value.division ? "Not set" : "Choose a division first"}
          </NativeSelectOption>
          {/* Keeps a saved district that is not on the list. */}
          {value.district && !districts.includes(value.district) && (
            <NativeSelectOption value={value.district}>{value.district}</NativeSelectOption>
          )}
          {districts.map((district) => (
            <NativeSelectOption key={district} value={district}>
              {district}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>
    </>
  );
}

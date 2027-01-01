import { SearchSelect } from "@/components/search-select";
import { HOME } from "@/lib/call-status";
import { DIVISIONS, districtsOf } from "@/lib/geo";

type Place = { division: string; district: string };

const toOption = (text: string) => ({ value: text, label: text });

/**
 * A division and a district. The district can be chosen first, and then also
 * fills in its division.
 */
export function PlacePicker({
  divisionName,
  districtName,
  value,
  onChange,
  awayOnly,
}: {
  divisionName: string;
  districtName: string;
  value: Place;
  onChange: (value: Place) => void;
  /** Leaves out Bhola. */
  awayOnly?: boolean;
}) {
  // Bhola first, because it is the most common.
  const districts = (value.division ? [...districtsOf(value.division)] : DIVISIONS.flatMap(districtsOf))
    .filter((district) => !awayOnly || district !== HOME.district)
    .sort((a, b) => a.localeCompare(b))
    .sort((a, b) => Number(b === HOME.district) - Number(a === HOME.district));
  // Keeps a saved district that is not on the list.
  if (value.district && !districts.includes(value.district)) districts.unshift(value.district);

  return (
    <div className="grid grid-cols-2 gap-x-4 max-md:gap-x-3">
      <SearchSelect
        name={divisionName}
        label="Division"
        options={DIVISIONS.map(toOption)}
        value={value.division}
        onChange={(division) => {
          if (division !== value.division) onChange({ division, district: "" });
        }}
      />
      <SearchSelect
        name={districtName}
        label="District"
        options={districts.map(toOption)}
        value={value.district}
        onChange={(district) =>
          onChange({
            division:
              DIVISIONS.find((division) => districtsOf(division).includes(district)) ??
              value.division,
            district,
          })
        }
      />
    </div>
  );
}

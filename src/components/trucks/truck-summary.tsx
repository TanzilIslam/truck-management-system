import { StarIcon } from "lucide-react";

export function Rating({ value }: { value: number | null }) {
  if (!value) return null;
  return (
    <span
      className="inline-flex items-center gap-0.5 text-sm font-medium"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {value}
      <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
    </span>
  );
}

export function formatSpecs(truck: {
  truckSize: number | null;
  truckLoadCapacity: number | null;
  truckType: string | null;
}) {
  return [
    truck.truckSize && `${truck.truckSize} ft`,
    truck.truckLoadCapacity && `${truck.truckLoadCapacity} ton`,
    truck.truckType,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** What to call a truck when some of its details are missing. */
export function truckTitle(truck: {
  driverName: string | null;
  truckNumber: string | null;
  ownerName: string | null;
  driverPhoneNumber: string | null;
  ownerPhoneNumber: string | null;
}) {
  return (
    truck.driverName ||
    truck.truckNumber ||
    truck.ownerName ||
    truck.driverPhoneNumber ||
    truck.ownerPhoneNumber ||
    "Unnamed truck"
  );
}

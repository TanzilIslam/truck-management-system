import { z } from "zod";

import { HOME, LOCATION_FILTERS } from "@/lib/call-status";
import { daysUntil, fromDateTimeInput } from "@/lib/dates";
import { emptyToNull, optionalDivision, optionalText } from "@/lib/form-schema";
import { DIVISIONS } from "@/lib/geo";
import { TRUCK_TYPES } from "@/lib/options";
import { DEFAULTS, SORTS } from "@/lib/truck-search";

const optionalNumber = (max: number) =>
  z.preprocess(
    emptyToNull,
    z.coerce.number("Enter a number").positive("Must be more than 0").max(max).nullable(),
  );

export const truckSchema = z
  .object({
    driverName: optionalText(),
    driverPhoneNumber: optionalText(50),
    driverAddressDivision: optionalDivision,
    driverAddressDistrict: optionalText(),
    driverAddress: optionalText(500),

    truckNumber: optionalText(),
    truckSize: optionalNumber(200),
    truckLoadCapacity: optionalNumber(1000),
    truckType: z.preprocess(emptyToNull, z.enum(TRUCK_TYPES).nullable()),
    truckRotation: z.array(z.enum(DIVISIONS)),
    truckModel: optionalText(),
    truckCompany: optionalText(),
    truckColor: optionalText(50),
    truckCabinetColor: optionalText(50),
    specialIdentity: optionalText(500),
    rating: z.preprocess(emptyToNull, z.coerce.number().int().min(1).max(5).nullable()),
    isActive: z.boolean(),

    ownerName: optionalText(),
    ownerPhoneNumber: optionalText(50),
    ownerAddressDivision: optionalDivision,
    ownerAddressDistrict: optionalText(),
    ownerAddress: optionalText(500),
  })
  .refine(
    (t) => t.driverName || t.driverPhoneNumber || t.ownerName || t.ownerPhoneNumber,
    { path: ["driverName"], message: "Add a name or phone number for the driver or owner" },
  );

const callFields = z.object({
  calledAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time")
    .transform(fromDateTimeInput)
    // One minute of slack for a clock that runs slightly ahead.
    .refine((d) => d.getTime() <= Date.now() + 60_000, "The call can't be in the future"),
  division: optionalDivision,
  district: optionalText(),
  area: optionalText(),
  arrivesOn: z.preprocess(emptyToNull, z.iso.date("Choose a date").nullable()),
  note: optionalText(500),
});

const MAX_ARRIVAL_DAYS = 60;

export const callSchema = callFields
  // A driver who is already here has no arrival date.
  .transform((call) => ({
    ...call,
    arrivesOn: call.district === HOME.district ? null : call.arrivesOn,
  }))
  .refine((call) => !call.arrivesOn || daysUntil(call.arrivesOn, call.calledAt) >= 0, {
    message: "The arrival can't be before the call",
  })
  .refine((call) => !call.arrivesOn || daysUntil(call.arrivesOn) <= MAX_ARRIVAL_DAYS, {
    message: `The arrival must be within ${MAX_ARRIVAL_DAYS} days`,
  });

const param = <T extends z.ZodType>(schema: T) => schema.optional().catch(undefined);

/** The trucks page filters, read from the URL. Bad values are ignored. */
export const truckFiltersSchema = z.object({
  q: param(z.string().trim().max(100)),
  size: param(z.coerce.number().positive()),
  ton: param(z.coerce.number().positive()),
  rotation: param(z.enum(DIVISIONS)),
  type: param(z.enum(TRUCK_TYPES)),
  rating: param(z.coerce.number().int().min(1).max(5)),
  /** Only trucks with photos of their documents. */
  documents: param(z.literal("yes")),
  status: z.enum(["active", "inactive", "all"]).catch("active"),
  sort: z.enum(SORTS).catch(DEFAULTS.sort),
  /** The first tab with trucks when not set. */
  location: param(z.enum(LOCATION_FILTERS)),
  /** Set while choosing a truck for this chalan. */
  chalan: param(z.coerce.number().int().positive()),
  /** Set while choosing a truck for a new chalan of this client. */
  client: param(z.coerce.number().int().positive()),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

export type TruckFilters = z.infer<typeof truckFiltersSchema>;

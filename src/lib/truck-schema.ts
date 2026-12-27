import { z } from "zod";

import { fromDateTimeInput } from "@/lib/dates";
import { DIVISIONS } from "@/lib/geo";
import { TRUCK_TYPES } from "@/lib/options";

const emptyToNull = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : (value ?? null);

const optionalText = (max = 200) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).nullable());

const optionalNumber = (max: number) =>
  z.preprocess(
    emptyToNull,
    z.coerce.number("Enter a number").positive("Must be more than 0").max(max).nullable(),
  );

const optionalDivision = z.preprocess(emptyToNull, z.enum(DIVISIONS).nullable());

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

export type TruckField = keyof z.infer<typeof truckSchema>;

export const callSchema = z.object({
  calledAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time")
    .transform(fromDateTimeInput)
    // One minute of slack for a clock that runs slightly ahead.
    .refine((d) => d.getTime() <= Date.now() + 60_000, "The call can't be in the future"),
  division: optionalDivision,
  district: optionalText(),
  area: optionalText(),
  note: optionalText(500),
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
  status: z.enum(["active", "inactive", "all"]).catch("active"),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

export type TruckFilters = z.infer<typeof truckFiltersSchema>;

import { z } from "zod";

import { emptyToNull, optionalText } from "@/lib/form-schema";
import { DIVISIONS } from "@/lib/geo";
import { CHALAN_STATUSES } from "@/lib/options";

const optionalId = z.preprocess(emptyToNull, z.coerce.number().int().positive().nullable());

const optionalAmount = z.preprocess(
  emptyToNull,
  z.coerce.number("Enter a number").min(0, "Can't be less than 0").max(99_999_999).nullable(),
);

const optionalTaka = z.preprocess(
  emptyToNull,
  z.coerce
    .number("Enter a number")
    .int("Enter whole taka")
    .min(0, "Can't be less than 0")
    .max(999_999_999)
    .nullable(),
);

const optionalDate = z.preprocess(emptyToNull, z.iso.date("Choose a date").nullable());

export const chalanSchema = z
  .object({
    isDraft: z.boolean(),
    truckId: z.preprocess(emptyToNull, z.uuid().nullable()),
    clientId: optionalId,
    productId: optionalId,
    date: optionalDate,
    destination: z.enum(DIVISIONS, "Choose a destination"),
    destinationDetails: optionalText(500),
    receiverName: optionalText(),
    receiverPhoneNumber: optionalText(50),
    quantity: optionalAmount,
    numberOfBags: optionalAmount,
    chargeAmount: optionalTaka,
    advancedAmount: optionalTaka,
    commissionAmount: optionalTaka,
    dueAmount: optionalTaka,
  })
  .refine((c) => c.isDraft || c.truckId, {
    path: ["truckId"],
    message: "Choose a truck, or save as a draft",
  });

export const statusSchema = z.enum(CHALAN_STATUSES);

/** The chalans page filters, read from the URL. Bad values are ignored. */
export const chalanFiltersSchema = z.object({
  from: optionalDate.catch(null),
  to: optionalDate.catch(null),
  status: z.enum([...CHALAN_STATUSES, "none", "draft", "all"]).catch("all"),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});

export type ChalanFilters = z.infer<typeof chalanFiltersSchema>;

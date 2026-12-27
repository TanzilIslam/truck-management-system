import { z } from "zod";

import { DIVISIONS } from "@/lib/geo";

/** Field errors sent back to a form, or null when it was saved. */
export type FieldErrors = Record<string, string[] | undefined>;
export type SaveResult = { errors: FieldErrors | null };

export const emptyToNull = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : (value ?? null);

export const optionalText = (max = 200) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).nullable());

export const requiredText = (message: string, max = 200) =>
  z.string().trim().min(1, message).max(max);

export const optionalDivision = z.preprocess(emptyToNull, z.enum(DIVISIONS).nullable());

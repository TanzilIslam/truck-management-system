/** Whole taka with Bangladeshi grouping, e.g. ৳1,25,000. */
export function formatTaka(amount: number | null) {
  return amount === null ? "–" : `৳${amount.toLocaleString("en-IN")}`;
}

const SEPARATORS = /[,/;&\n]/;
const SHORTEST_NUMBER = 6;

/** Phone digits in English, because phone apps can't dial Bangla ones. */
function toDigits(phone: string) {
  return phone
    .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6))
    .replace(/[^\d+]/g, "");
}

export function telUrl(phone: string) {
  // "01711-111111/2" calls the first number.
  const first = toDigits(phone.split(SEPARATORS)[0]);
  return `tel:${first.length >= SHORTEST_NUMBER ? first : toDigits(phone)}`;
}

/** The numbers in a phone field, which can hold more than one ("017… / 018…"). */
export function splitPhones(phone: string | null) {
  if (!phone || !toDigits(phone)) return [];
  const parts = [...new Set(phone.split(SEPARATORS).map((part) => part.trim()))].filter(Boolean);
  // Short parts are not whole numbers, such as "01711-111111/2".
  return parts.every((part) => toDigits(part).length >= SHORTEST_NUMBER) ? parts : [phone.trim()];
}

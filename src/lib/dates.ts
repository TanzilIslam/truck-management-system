// Everything is shown in Bangladesh time (UTC+6, no daylight saving).
const TIME_ZONE = "Asia/Dhaka";
const OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const dhakaDay = (date: Date) =>
  Math.floor((date.getTime() + OFFSET_MS) / DAY_MS);

/** Calendar days between the date and now: 0 is today, 1 is yesterday. */
export function daysAgo(date: Date, now = new Date()) {
  return Math.max(0, dhakaDay(now) - dhakaDay(date));
}

export function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    timeZone: TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Leaves out the time when it is exactly midnight (old calls had no time). */
export function formatDateTime(date: Date) {
  if ((date.getTime() + OFFSET_MS) % DAY_MS === 0) return formatDate(date);
  const time = date.toLocaleTimeString("en-US", {
    timeZone: TIME_ZONE,
    hour: "numeric",
    minute: "2-digit",
  });
  return `${formatDate(date)}, ${time}`;
}

/** Without the year, such as "31 Jan, 9:15 AM". */
export function formatDateTimeShort(date: Date) {
  return formatDateTime(date).replace(/ \d{4}/, "");
}

/** With the year only when it is not this year. */
export function formatCallTime(date: Date) {
  const year = (d: Date) => toDateTimeInput(d).slice(0, 4);
  return year(date) === year(new Date()) ? formatDateTimeShort(date) : formatDateTime(date);
}

export function formatDaysAgo(date: Date) {
  const days = daysAgo(date);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days <= 30) return `${days} days ago`;
  return formatDate(date);
}

/** Value for <input type="datetime-local">, in Bangladesh time. */
export function toDateTimeInput(date: Date) {
  return new Date(date.getTime() + OFFSET_MS).toISOString().slice(0, 16);
}

export function fromDateTimeInput(value: string) {
  return new Date(`${value}:00+06:00`);
}

/** For date-only columns, which come as "2026-01-31". */
export function formatDay(day: string) {
  return formatDate(fromDateTimeInput(`${day}T00:00`));
}

/** Without the year, such as "31 Jan". */
export function formatDayShort(day: string) {
  return formatDay(day).replace(/ \d{4}$/, "");
}

/** With the year only when it is not this year. */
export function formatDayInList(day: string) {
  return day.slice(0, 4) === today().slice(0, 4) ? formatDayShort(day) : formatDay(day);
}

/** Calendar days from now until a day like "2026-01-31". Negative in the past. */
export function daysUntil(day: string, now = new Date()) {
  return dhakaDay(fromDateTimeInput(`${day}T00:00`)) - dhakaDay(now);
}

/** The day in Bangladesh this many days from now, as "2026-01-31". */
export function dayFromNow(days: number) {
  return toDateTimeInput(new Date(Date.now() + days * DAY_MS)).slice(0, 10);
}

/** Today in Bangladesh, as "2026-01-31". */
export function today() {
  return dayFromNow(0);
}

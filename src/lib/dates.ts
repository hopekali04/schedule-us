// Goals start and end on calendar days, not at instants, so they are handled as
// YYYY-MM-DD strings. Those sort correctly and never shift between time zones.

const DAY_MS = 24 * 60 * 60 * 1000;

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function toUtcDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

export function fromUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Today's date as seen in a time zone. Unknown zones fall back to UTC. */
export function todayIn(timeZone: string | undefined, now = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const part = (type: string) => parts.find((p) => p.type === type)?.value;
    return `${part("year")}-${part("month")}-${part("day")}`;
  } catch {
    return fromUtcDate(now);
  }
}

export function addDays(date: string, days: number): string {
  return fromUtcDate(new Date(toUtcDate(date).getTime() + days * DAY_MS));
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtcDate(to).getTime() - toUtcDate(from).getTime()) / DAY_MS);
}

/** "9 Jan", or "9 Jan 2028" when the year differs from `today`'s. */
export function formatDate(date: string, today?: string): string {
  const sameYear = today?.slice(0, 4) === date.slice(0, 4);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: sameYear ? undefined : "numeric",
    timeZone: "UTC",
  }).format(toUtcDate(date));
}

/** A due date relative to today: "Due today", "3 days left", "2 days late". */
export function formatDaysLeft(daysLeft: number): string {
  if (daysLeft === 0) return "Due today";
  if (daysLeft === 1) return "Due tomorrow";
  if (daysLeft === -1) return "1 day late";
  return daysLeft > 0 ? `${daysLeft} days left` : `${-daysLeft} days late`;
}

/** Common due dates, each at least two weeks out and none repeated. */
export function dueDatePresets(today: string): { label: string; date: string }[] {
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7)) - 1;
  // Day 0 of a month is the last day of the month before it.
  const endOfMonth = (index: number) => fromUtcDate(new Date(Date.UTC(year, index + 1, 0)));

  const presets = [
    { label: "In 2 weeks", date: addDays(today, 14) },
    { label: "End of month", date: endOfMonth(month) },
    { label: "End of quarter", date: endOfMonth(Math.floor(month / 3) * 3 + 2) },
    { label: "End of year", date: `${year}-12-31` },
  ];
  return presets.filter(
    ({ date }, index) =>
      daysBetween(today, date) >= 14 && presets.findIndex((preset) => preset.date === date) === index,
  );
}

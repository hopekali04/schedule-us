import { addDays, daysBetween } from "@/lib/dates";

/** Where a goal's bar sits in a year, as percentages, or null if outside it. */
export function yearSpan(startAt: string, endAt: string, year: number) {
  const first = `${year}-01-01`;
  const next = `${year + 1}-01-01`;
  if (endAt < first || startAt >= next) return null;

  const days = daysBetween(first, next);
  const from = Math.max(0, daysBetween(first, startAt));
  // The due date is part of the goal, so the bar runs to the end of that day.
  const to = Math.min(days, daysBetween(first, addDays(endAt, 1)));
  return { left: (from / days) * 100, width: ((to - from) / days) * 100 };
}

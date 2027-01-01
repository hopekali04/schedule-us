import { describe, expect, it } from "vitest";
import { addDays, daysBetween, formatDate, formatDaysLeft, isCalendarDate, todayIn } from "./dates";

describe("dates", () => {
  it("rejects impossible and loosely formatted dates", () => {
    expect(isCalendarDate("2027-02-28")).toBe(true);
    expect(isCalendarDate("2027-02-30")).toBe(false);
    expect(isCalendarDate("2027-2-3")).toBe(false);
    expect(isCalendarDate("soon")).toBe(false);
  });

  it("finds today in the user's zone, falling back to UTC", () => {
    const lateEvening = new Date("2027-01-01T22:30:00Z");
    expect(todayIn("Africa/Blantyre", lateEvening)).toBe("2027-01-02");
    expect(todayIn("UTC", lateEvening)).toBe("2027-01-01");
    expect(todayIn("Not/AZone", lateEvening)).toBe("2027-01-01");
  });

  it("counts days across month, year and daylight-saving boundaries", () => {
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3);
    expect(daysBetween("2027-03-27", "2027-03-29")).toBe(2);
    expect(daysBetween("2027-01-05", "2027-01-01")).toBe(-4);
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });

  it("formats for reading", () => {
    expect(formatDate("2027-01-09", "2027-05-01")).toBe("9 Jan");
    expect(formatDate("2028-01-09", "2027-05-01")).toBe("9 Jan 2028");
    expect([0, 1, 5, -1, -3].map(formatDaysLeft)).toEqual([
      "Due today", "Due tomorrow", "5 days left", "1 day late", "3 days late",
    ]);
  });
});

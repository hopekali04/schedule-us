import { expect, it } from "vitest";
import { yearSpan } from "./year-plan";

it("covers the whole year, including the last day", () => {
  expect(yearSpan("2027-01-01", "2027-12-31", 2027)).toEqual({ left: 0, width: 100 });
});

it("clips goals that cross into another year", () => {
  const span = yearSpan("2026-11-01", "2027-01-31", 2027)!;
  expect(span.left).toBe(0);
  expect(span.width).toBeCloseTo((31 / 365) * 100);
});

it("leaves out goals from other years", () => {
  expect(yearSpan("2026-01-01", "2026-12-31", 2027)).toBeNull();
  expect(yearSpan("2028-01-01", "2028-02-01", 2027)).toBeNull();
});

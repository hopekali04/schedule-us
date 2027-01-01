import { describe, expect, it } from "vitest";
import type { GoalWithProgress } from "@/types/types";
import { completedByWeek, nextUp, summarise } from "./overview";

const step = (id: string, isCompleted: boolean) => ({
  id, goalId: "g", description: id, stepNumber: 1, isCompleted, completedAt: null,
});
const goal = (over: Partial<GoalWithProgress>) =>
  ({ id: "g", name: "g", status: "On Track", daysLeft: 30, steps: [], ...over }) as GoalWithProgress;

describe("nextUp", () => {
  it("puts the most urgent goal first and picks its first open step", () => {
    const items = nextUp([
      goal({ id: "calm", daysLeft: 2, steps: [step("a", false)] }),
      goal({ id: "late", status: "Overdue", daysLeft: -3, steps: [step("b", true), step("c", false)] }),
      goal({ id: "risky", status: "At Risk", daysLeft: 9, steps: [step("d", false)] }),
    ]);
    expect(items.map((item) => item.goal.id)).toEqual(["late", "risky", "calm"]);
    expect(items[0]).toMatchObject({ kind: "step", step: { id: "c" } });
  });

  it("separates goals that are ready to finish from ones without steps", () => {
    expect(nextUp([goal({ steps: [step("a", true)] }), goal({})]).map((item) => item.kind)).toEqual(["finish", "plan"]);
  });

  it("leaves out goals that are finished or haven't started", () => {
    expect(nextUp([goal({ status: "Completed" }), goal({ status: "Closed" }), goal({ status: "Not Started" })])).toEqual([]);
  });
});

describe("completedByWeek", () => {
  it("counts Monday to Sunday and ignores anything outside the range", () => {
    // 2027-01-01 is a Friday; its week starts on Monday 2026-12-28.
    const weeks = completedByWeek(["2026-12-28", "2027-01-01", "2026-12-27", "2026-12-21", "2026-01-01"], "2027-01-01", 2);
    expect(weeks).toEqual([{ start: "2026-12-21", count: 2 }, { start: "2026-12-28", count: 2 }]);
  });
});

describe("summarise", () => {
  it("mentions only what needs attention", () => {
    expect(summarise([])).toBe("No active goals.");
    expect(summarise([goal({})])).toBe("1 active goal, nothing due this week.");
    expect(summarise([goal({ status: "Overdue", daysLeft: -1 }), goal({ daysLeft: 0 })])).toBe(
      "2 active goals: 1 overdue, 1 due in the next 7 days.",
    );
  });
});

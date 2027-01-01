import { describe, expect, it } from "vitest";
import { calculateGoalProgress } from "./goal-progress";

const goal = { startAt: "2027-01-01", endAt: "2027-01-31", isCompleted: false, isClosed: false };
const steps = (done: number, total: number) =>
  Array.from({ length: total }, (_, index) => ({ isCompleted: index < done }));

describe("calculateGoalProgress", () => {
  it("is still on time on the due date and overdue the day after", () => {
    expect(calculateGoalProgress(goal, steps(3, 4), "2027-01-31")).toMatchObject({ status: "On Track", daysLeft: 0 });
    expect(calculateGoalProgress(goal, steps(3, 4), "2027-02-01")).toMatchObject({ status: "Overdue", daysLeft: -1 });
  });

  it("marks a goal without steps overdue instead of hiding it as not started", () => {
    expect(calculateGoalProgress(goal, [], "2027-02-10").status).toBe("Overdue");
  });

  it("compares progress with elapsed time to decide what is at risk", () => {
    expect(calculateGoalProgress(goal, steps(0, 4), "2027-01-16").status).toBe("At Risk");
    expect(calculateGoalProgress(goal, steps(2, 4), "2027-01-16").status).toBe("On Track");
    expect(calculateGoalProgress(goal, steps(4, 4), "2027-01-30").status).toBe("On Track");
  });

  it("waits for the start date unless work has begun", () => {
    expect(calculateGoalProgress(goal, steps(0, 2), "2026-12-20").status).toBe("Not Started");
    expect(calculateGoalProgress(goal, steps(1, 2), "2026-12-20").status).toBe("On Track");
  });

  it("keeps real step counts on finished goals and doesn't credit closed ones", () => {
    expect(calculateGoalProgress({ ...goal, isCompleted: true }, steps(1, 4), "2027-01-10")).toMatchObject({
      status: "Completed", progressPercentage: 100, completedSteps: 1, totalSteps: 4,
    });
    expect(calculateGoalProgress({ ...goal, isClosed: true }, steps(1, 4), "2027-01-10")).toMatchObject({
      status: "Closed", progressPercentage: 25,
    });
  });

  it("handles a goal that starts and ends on the same day", () => {
    const sameDay = { ...goal, endAt: goal.startAt };
    expect(calculateGoalProgress(sameDay, [], "2027-01-01").status).toBe("On Track");
  });
});

import { daysBetween } from "@/lib/dates";
import type { Goal, GoalProgress, GoalStatus, GoalStep } from "@/types/types";

/** How far progress may trail the calendar before a goal counts as at risk. */
const AT_RISK_GAP = 0.25;

type GoalDates = Pick<Goal, "startAt" | "endAt" | "isCompleted" | "isClosed">;

export function calculateGoalProgress(
  goal: GoalDates,
  steps: Pick<GoalStep, "isCompleted">[],
  today: string,
): GoalProgress {
  const totalSteps = steps.length;
  const completedSteps = steps.filter((step) => step.isCompleted).length;
  const done = totalSteps === 0 ? 0 : completedSteps / totalSteps;

  return {
    status: goalStatus(goal, done, completedSteps, today),
    progressPercentage: goal.isCompleted ? 100 : Math.round(done * 100),
    completedSteps,
    totalSteps,
    daysLeft: daysBetween(today, goal.endAt),
  };
}

function goalStatus(
  goal: GoalDates,
  done: number,
  completedSteps: number,
  today: string,
): GoalStatus {
  if (goal.isClosed) return "Closed";
  if (goal.isCompleted) return "Completed";
  // The due date itself is still on time.
  if (today > goal.endAt) return "Overdue";
  if (today < goal.startAt) return completedSteps > 0 ? "On Track" : "Not Started";

  const totalDays = Math.max(1, daysBetween(goal.startAt, goal.endAt));
  const elapsed = daysBetween(goal.startAt, today) / totalDays;
  return elapsed - done > AT_RISK_GAP && done < 1 ? "At Risk" : "On Track";
}

export function isActive(goal: { status: GoalStatus }): boolean {
  return goal.status !== "Completed" && goal.status !== "Closed";
}

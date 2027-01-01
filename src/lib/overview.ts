import { addDays, daysBetween, toUtcDate } from "@/lib/dates";
import { isActive } from "@/lib/goal-progress";
import type { GoalStep, GoalWithProgress } from "@/types/types";

export type NextUp =
  | { kind: "step"; goal: GoalWithProgress; step: GoalStep }
  /** Every step is done, so the goal can be completed. */
  | { kind: "finish"; goal: GoalWithProgress }
  /** Nothing to tick off until the goal has steps. */
  | { kind: "plan"; goal: GoalWithProgress };

const URGENCY = { Overdue: 0, "At Risk": 1, "On Track": 2, "Not Started": 3, Completed: 4, Closed: 4 };

/** One next action per goal that has started, most urgent first. */
export function nextUp(goals: GoalWithProgress[]): NextUp[] {
  return goals
    .filter((goal) => isActive(goal) && goal.status !== "Not Started")
    .sort((a, b) => URGENCY[a.status] - URGENCY[b.status] || a.daysLeft - b.daysLeft)
    .map((goal): NextUp => {
      const step = goal.steps.find((candidate) => !candidate.isCompleted);
      if (step) return { kind: "step", goal, step };
      return { kind: goal.steps.length > 0 ? "finish" : "plan", goal };
    });
}

/** Steps completed in each of the last `weeks` weeks (Monday first), oldest first. */
export function completedByWeek(completedOn: string[], today: string, weeks = 8) {
  const weekday = (toUtcDate(today).getUTCDay() + 6) % 7;
  const firstWeek = addDays(today, -weekday - (weeks - 1) * 7);
  const counts = Array.from({ length: weeks }, (_, index) => ({ start: addDays(firstWeek, index * 7), count: 0 }));
  for (const date of completedOn) {
    const index = Math.floor(daysBetween(firstWeek, date) / 7);
    if (counts[index]) counts[index].count += 1;
  }
  return counts;
}

/** A sentence on what needs attention. */
export function summarise(goals: GoalWithProgress[]): string {
  const active = goals.filter(isActive);
  if (active.length === 0) return "No active goals.";
  const overdue = active.filter((goal) => goal.status === "Overdue").length;
  const dueSoon = active.filter((goal) => goal.daysLeft >= 0 && goal.daysLeft <= 7).length;
  const parts = [
    overdue > 0 && `${overdue} overdue`,
    dueSoon > 0 && `${dueSoon} due in the next 7 days`,
  ].filter(Boolean);
  const total = `${active.length} active ${active.length === 1 ? "goal" : "goals"}`;
  return parts.length > 0 ? `${total}: ${parts.join(", ")}.` : `${total}, nothing due this week.`;
}

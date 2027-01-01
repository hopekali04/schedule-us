import Link from "next/link";
import { CategoryDot } from "@/components/goals/category-dot";
import { GoalStatus } from "@/components/goals/goal-status";
import { Progress } from "@/components/ui/progress";
import { formatDate, formatDaysLeft } from "@/lib/dates";
import { isActive } from "@/lib/goal-progress";
import type { GoalWithProgress } from "@/types/types";

interface GoalListProps {
  goals: GoalWithProgress[];
  today: string;
  /** Group names by id. Leave out where every goal is in the same group. */
  groupNames?: Map<string, string>;
}

export function GoalList({ goals, today, groupNames }: GoalListProps) {
  return (
    <ul className="divide-y border-y">
      {goals.map((goal) => (
        <li
          key={goal.id}
          className="relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1.5 py-3.5 sm:px-2 hover:bg-accent md:grid-cols-[minmax(0,1fr)_10rem_7rem_8rem]"
        >
          <div className="min-w-0 max-md:col-span-2">
            {/* The link covers the row, so all of it is clickable. */}
            <Link href={`/goals/${goal.id}`} className="font-semibold after:absolute after:inset-0">
              {goal.name}
            </Link>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {groupNames && <span>{groupNames.get(goal.groupId)}</span>}
              {goal.category && (
                <span className="inline-flex items-center gap-1.5">
                  <CategoryDot color={goal.category.color} /> {goal.category.name}
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm max-md:order-last max-md:col-span-2">
            <Progress value={goal.progressPercentage} aria-label={`${goal.name} progress`} />
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {goal.totalSteps > 0 ? `${goal.completedSteps} of ${goal.totalSteps}` : "No steps"}
            </span>
          </div>
          <GoalStatus status={goal.status} />
          <div className="flex gap-2 text-right text-sm md:block">
            <p>{formatDate(goal.endAt, today)}</p>
            {isActive(goal) && <p className="text-muted-foreground">{formatDaysLeft(goal.daysLeft)}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";
import { formatDate } from "@/lib/dates";
import { yearSpan } from "@/lib/year-plan";
import type { GoalWithProgress, Group } from "@/types/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const NO_CATEGORY = "var(--muted-foreground)";

interface YearPlanProps {
  goals: GoalWithProgress[];
  groups: Group[];
  year: number;
  today: string;
}

export function YearPlan({ goals, groups, year, today }: YearPlanProps) {
  const rows = goals.flatMap((goal) => {
    const span = goal.status === "Closed" ? null : yearSpan(goal.startAt, goal.endAt, year);
    return span ? [{ goal, span }] : [];
  });
  const todayAt = yearSpan(today, today, year)?.left;

  if (rows.length === 0) {
    return <p className="rounded-lg bg-secondary px-6 py-10 text-muted-foreground">No goals run in {year}.</p>;
  }

  return (
    <div className="overflow-x-auto" role="region" aria-label={`Goals in ${year}`} tabIndex={0}>
      <div className="relative min-w-[56rem]">
        {/* Month lines and today sit behind every row, right of the names. */}
        <div aria-hidden className="absolute inset-y-0 right-0 left-40 sm:left-64">
          {MONTHS.map((month, index) => (
            <span
              key={month}
              className="absolute inset-y-0 border-l pt-1 pl-1.5 text-sm text-muted-foreground"
              style={{ left: `${yearSpan(`${year}-${String(index + 1).padStart(2, "0")}-01`, `${year}-12-31`, year)!.left}%` }}
            >
              {month}
            </span>
          ))}
          {todayAt !== undefined && (
            <span className="absolute top-8 bottom-0 z-[1] w-0.5 bg-primary" style={{ left: `${todayAt}%` }} />
          )}
        </div>

        <div className="pt-9">
          {groups.map((group) => {
            const groupRows = rows.filter(({ goal }) => goal.groupId === group.id);
            if (groupRows.length === 0) return null;
            return (
              <section key={group.id} className="mb-4">
                <h2 className="sticky left-0 w-40 truncate bg-background py-1 text-sm font-semibold text-muted-foreground sm:w-64">
                  {group.name}
                </h2>
                <ul>
                  {groupRows.map(({ goal, span }) => (
                    <PlanRow key={goal.id} goal={goal} span={span} today={today} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function PlanRow({ goal, span, today }: { goal: GoalWithProgress; span: { left: number; width: number }; today: string }) {
  const color = goal.category?.color ?? NO_CATEGORY;
  const dates = `${formatDate(goal.startAt, today)} to ${formatDate(goal.endAt, today)}`;
  const summary = `${goal.name}: ${dates}, ${goal.progressPercentage}% done`;

  return (
    <li className="group flex h-10 items-center">
      <Link
        href={`/goals/${goal.id}`}
        className="sticky left-0 z-[2] flex h-full w-40 shrink-0 items-center bg-background pr-4 group-hover:text-primary hover:underline focus-visible:-outline-offset-2 sm:w-64"
      >
        <span className="truncate">{goal.name}</span>
        <span className="sr-only">
          , {dates}, {goal.progressPercentage}% done
        </span>
      </Link>
      <div className="relative h-full flex-1">
        <Link
          href={`/goals/${goal.id}`}
          tabIndex={-1}
          aria-hidden
          title={summary}
          className="absolute inset-y-2.5 min-w-1.5 overflow-hidden rounded group-hover:ring-2 group-hover:ring-ring/50"
          style={{
            left: `${span.left}%`,
            width: `${span.width}%`,
            backgroundColor: `color-mix(in srgb, ${color} 28%, var(--background))`,
          }}
        >
          <span className="block h-full" style={{ width: `${goal.progressPercentage}%`, backgroundColor: color }} />
        </Link>
      </div>
    </li>
  );
}

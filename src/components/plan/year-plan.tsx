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
    <div className="md:overflow-x-auto" role="region" aria-label={`Goals in ${year}`} tabIndex={0}>
      <div className="relative md:min-w-[56rem]">
        {/* Month lines and today sit behind every row. Names are above the bars on phones, left of them elsewhere. */}
        <div aria-hidden className="absolute inset-y-0 right-0 left-0 md:left-64">
          {MONTHS.map((month, index) => (
            <span
              key={month}
              className="absolute inset-y-0 border-l pt-1 pl-1 text-sm text-muted-foreground md:pl-1.5"
              style={{ left: `${yearSpan(`${year}-${String(index + 1).padStart(2, "0")}-01`, `${year}-12-31`, year)!.left}%` }}
            >
              <span className="md:hidden">{month[0]}</span>
              <span className="max-md:hidden">{month}</span>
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
                <h2 className="relative z-[2] truncate bg-background py-1 text-sm font-semibold text-muted-foreground md:sticky md:left-0 md:z-auto md:w-64">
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
    <li className="group relative flex flex-col pb-2 md:h-10 md:flex-row md:items-center md:pb-0">
      <Link
        href={`/goals/${goal.id}`}
        className="z-[2] flex min-h-8 shrink-0 items-center justify-between gap-4 bg-background group-hover:text-primary hover:underline focus-visible:-outline-offset-2 max-md:after:absolute max-md:after:inset-0 md:sticky md:left-0 md:h-full md:w-64 md:pr-4"
      >
        <span className="truncate">{goal.name}</span>
        <span aria-hidden className="shrink-0 text-sm text-muted-foreground md:hidden">
          {formatDate(goal.endAt, today)}
        </span>
        <span className="sr-only">
          , {dates}, {goal.progressPercentage}% done
        </span>
      </Link>
      <div className="relative h-4 md:h-full md:flex-1">
        <Link
          href={`/goals/${goal.id}`}
          tabIndex={-1}
          aria-hidden
          title={summary}
          className="absolute inset-y-0 min-w-1.5 md:inset-y-2.5 overflow-hidden rounded group-hover:ring-2 group-hover:ring-ring/50"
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

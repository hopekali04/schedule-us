"use client";

import { useState } from "react";
import Link from "next/link";
import { NextUpItem } from "@/components/overview/next-up-item";
import { WeeklySteps } from "@/components/overview/weekly-steps";
import { PageHeader } from "@/components/layout/page-header";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate, toUtcDate } from "@/lib/dates";
import { isActive } from "@/lib/goal-progress";
import { nextUp, summarise } from "@/lib/overview";
import type { GoalWithProgress } from "@/types/types";

const SHOWN = 8;

interface OverviewProps {
  goals: GoalWithProgress[];
  today: string;
  weeks: { start: string; count: number }[];
}

export function Overview({ goals, today, weeks }: OverviewProps) {
  const { open } = useWorkspace();
  const [showAll, setShowAll] = useState(false);
  const items = nextUp(goals);
  const upcoming = goals.filter((goal) => isActive(goal) && goal.daysLeft >= 0).slice(0, 5);
  const heading = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(toUtcDate(today));

  if (goals.length === 0) {
    return (
      <>
        <PageHeader title={heading} />
        <EmptyState
          title="What do you want to get done this year?"
          action={<Button onClick={() => open({ type: "goal" })}>New goal</Button>}
        >
          Add a goal and break it into steps. This page will then show the next step for each one, most urgent first.
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader title={heading} description={summarise(goals)} />
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section aria-labelledby="next-heading">
          <h2 id="next-heading" className="mb-2 text-lg font-bold">
            Next steps
          </h2>
          {items.length > 0 ? (
            <ul className="divide-y border-y">
              {items.slice(0, showAll ? undefined : SHOWN).map((item) => (
                <NextUpItem key={item.kind === "step" ? item.step.id : item.goal.id} item={item} />
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">You&apos;re clear. Nothing that has started needs a next step.</p>
          )}
          {items.length > SHOWN && !showAll && (
            <Button variant="ghost" className="mt-2 text-primary" onClick={() => setShowAll(true)}>
              Show {items.length - SHOWN} more
            </Button>
          )}
        </section>

        <div className="space-y-10">
          <WeeklySteps weeks={weeks} today={today} />
          {upcoming.length > 0 && (
            <section aria-labelledby="due-heading">
              <h2 id="due-heading" className="mb-2 text-lg font-bold">
                Coming due
              </h2>
              <ul>
                {upcoming.map((goal) => (
                  <li key={goal.id} className="flex items-baseline justify-between gap-4">
                    <Link href={`/goals/${goal.id}`} className="min-w-0 flex-1 truncate py-1.5 hover:text-primary hover:underline pointer-coarse:py-2.5">
                      {goal.name}
                    </Link>
                    <span className="shrink-0 text-sm text-muted-foreground">{formatDate(goal.endAt, today)}</span>
                  </li>
                ))}
              </ul>
              <Link href="/plan" className="mt-1 inline-block py-2 text-sm font-semibold text-primary hover:underline">
                See the year plan
              </Link>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

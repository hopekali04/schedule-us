"use client";

import { useState } from "react";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

interface WeeklyStepsProps {
  weeks: { start: string; count: number }[];
  today: string;
}

/** Steps completed per week, from the recorded completion dates. */
export function WeeklySteps({ weeks, today }: WeeklyStepsProps) {
  const last = weeks.length - 1;
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = weeks[hovered ?? last];
  const highest = Math.max(1, ...weeks.map((week) => week.count));

  return (
    <section aria-labelledby="weekly-heading">
      <h2 id="weekly-heading" className="text-lg font-bold">
        Steps completed
      </h2>
      <p aria-hidden className="text-muted-foreground">
        <span className="font-semibold text-foreground tabular-nums">{shown.count}</span>{" "}
        {hovered === null || hovered === last ? "this week" : `in the week of ${formatDate(shown.start, today)}`}
      </p>
      <div aria-hidden className="mt-3 flex h-24 border-b" onMouseLeave={() => setHovered(null)}>
        {weeks.map((week, index) => (
          <div
            key={week.start}
            onMouseEnter={() => setHovered(index)}
            onClick={() => setHovered(index)}
            className="flex h-full flex-1 items-end px-[3px]"
          >
            <div
              className={cn("w-full rounded-t bg-primary", (hovered ?? last) !== index && "opacity-45")}
              style={{ height: `${(week.count / highest) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <p aria-hidden className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{formatDate(weeks[0].start, today)}</span>
        <span>This week</span>
      </p>
      <table className="sr-only">
        <caption>Steps completed per week</caption>
        <tbody>
          {weeks.map((week) => (
            <tr key={week.start}>
              <th scope="row">Week of {formatDate(week.start, today)}</th>
              <td>{week.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

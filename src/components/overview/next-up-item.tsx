"use client";

import Link from "next/link";
import { GoalStatus } from "@/components/goals/goal-status";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useGoalActions } from "@/hooks/use-goal-actions";
import { useStepToggle } from "@/hooks/use-step-toggle";
import { formatDaysLeft } from "@/lib/dates";
import type { NextUp } from "@/lib/overview";
import { cn } from "@/lib/utils";
import type { GoalStep, GoalWithProgress } from "@/types/types";

export function NextUpItem({ item }: { item: NextUp }) {
  const { complete } = useGoalActions();
  const { goal } = item;
  const name = (
    <Link href={`/goals/${goal.id}`} className="py-1.5 font-semibold hover:text-primary hover:underline">
      {goal.name}
    </Link>
  );

  if (item.kind === "step") return <StepRow goal={goal} step={item.step} />;

  return (
    <li className="flex items-center gap-4 py-3 pl-8 sm:pl-9">
      <div className="min-w-0 flex-1">
        <p>{name}</p>
        <p className="text-sm text-muted-foreground">
          {item.kind === "finish" ? "Every step is done" : `No steps yet, ${formatDaysLeft(goal.daysLeft).toLowerCase()}`}
        </p>
      </div>
      {item.kind === "finish" ? (
        <Button size="sm" onClick={() => complete(goal)}>
          Mark complete
        </Button>
      ) : (
        <Button asChild size="sm" variant="outline">
          <Link href={`/goals/${goal.id}`}>Add steps</Link>
        </Button>
      )}
    </li>
  );
}

function StepRow({ goal, step }: { goal: GoalWithProgress; step: GoalStep }) {
  const { isCompleted, toggle } = useStepToggle(step);

  return (
    <li className="flex items-start gap-3 py-3.5 sm:gap-4">
      <Checkbox
        id={`next-${step.id}`}
        checked={isCompleted}
        onCheckedChange={(checked) => toggle(checked === true)}
        className="mt-0.5"
      />
      <div className="min-w-0 flex-1">
        <label
          htmlFor={`next-${step.id}`}
          className={cn("block cursor-pointer font-semibold break-words", isCompleted && "text-muted-foreground line-through")}
        >
          {step.description}
        </label>
        <p className="text-sm text-muted-foreground">
          <Link href={`/goals/${goal.id}`} className="py-1.5 hover:text-primary hover:underline">
            {goal.name}
          </Link>
          <span>
            , {goal.completedSteps} of {goal.totalSteps} done
          </span>
        </p>
      </div>
      <div className="shrink-0 text-right text-sm">
        <p className={goal.status === "Overdue" ? "font-semibold text-destructive" : "text-muted-foreground"}>{formatDaysLeft(goal.daysLeft)}</p>
        {goal.status === "At Risk" && <GoalStatus status={goal.status} />}
      </div>
    </li>
  );
}

"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Ellipsis, Plus } from "lucide-react";
import { toast } from "sonner";
import { CategoryDot } from "@/components/goals/category-dot";
import { GoalStatus } from "@/components/goals/goal-status";
import { StepItem } from "@/components/goals/step-item";
import { PageHeader } from "@/components/layout/page-header";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useGoalActions } from "@/hooks/use-goal-actions";
import { addStep } from "@/lib/api";
import { formatDate, formatDaysLeft } from "@/lib/dates";
import { isActive } from "@/lib/goal-progress";
import type { GoalWithProgress } from "@/types/types";

export function GoalDetail({ goal, today }: { goal: GoalWithProgress; today: string }) {
  const router = useRouter();
  const { groups, open } = useWorkspace();
  const { complete, reopen, close, remove, refresh } = useGoalActions();
  const group = groups.find((candidate) => candidate.id === goal.groupId);
  const active = isActive(goal);
  const allStepsDone = goal.totalSteps > 0 && goal.completedSteps === goal.totalSteps;

  return (
    <>
      <Link href="/goals" className="-mt-2 mb-1 inline-block py-2 text-sm font-semibold text-primary hover:underline">
        All goals
      </Link>
      <PageHeader
        title={goal.name}
        actions={
          <>
            {active ? (
              <Button variant={allStepsDone ? "default" : "outline"} onClick={() => complete(goal)}>
                Mark complete
              </Button>
            ) : (
              <Button variant="outline" onClick={() => reopen(goal)}>
                Reopen
              </Button>
            )}
            <Button variant="outline" onClick={() => open({ type: "goal", goal })}>
              Edit
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="More actions">
                  <Ellipsis aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {active && <DropdownMenuItem onSelect={() => close(goal)}>Close without finishing</DropdownMenuItem>}
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={async () => {
                    if (await remove(goal)) router.push("/goals");
                  }}
                >
                  Delete goal
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <section aria-labelledby="steps-heading">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="steps-heading" className="text-lg font-bold">
              Steps
            </h2>
            {goal.totalSteps > 0 && (
              <p className="text-sm text-muted-foreground tabular-nums">
                {goal.completedSteps} of {goal.totalSteps} done
              </p>
            )}
          </div>
          {goal.totalSteps > 0 ? (
            <>
              <Progress
                value={(goal.completedSteps / goal.totalSteps) * 100}
                aria-label="Steps done"
                className="mt-3 mb-2"
              />
              <ul className="divide-y">
                {goal.steps.map((step) => (
                  <StepItem key={step.id} step={step} onChanged={refresh} />
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-1 mb-3 text-muted-foreground">
              Break this goal into small steps you can finish in one sitting.
            </p>
          )}
          <AddStep goalId={goal.id} onAdded={refresh} />
        </section>

        <aside>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-1 [&_dt]:text-sm [&_dt]:text-muted-foreground">
            <div>
              <dt>Status</dt>
              <dd>
                <GoalStatus status={goal.status} className="text-[15px]" />
              </dd>
            </div>
            <div>
              <dt>Due</dt>
              <dd>
                {formatDate(goal.endAt, today)}
                {active && <span className="text-muted-foreground"> ({formatDaysLeft(goal.daysLeft).toLowerCase()})</span>}
              </dd>
            </div>
            <div>
              <dt>Starts</dt>
              <dd>{formatDate(goal.startAt, today)}</dd>
            </div>
            {group && (
              <div>
                <dt>Group</dt>
                <dd>
                  <Link href={`/groups/${group.id}`} className="-my-2 inline-block py-2 font-semibold text-primary hover:underline">
                    {group.name}
                  </Link>
                </dd>
              </div>
            )}
            <div>
              <dt>Category</dt>
              <dd className="flex items-center gap-2">
                {goal.category ? (
                  <>
                    <CategoryDot color={goal.category.color} /> {goal.category.name}
                  </>
                ) : (
                  "None"
                )}
              </dd>
            </div>
            {goal.description && (
              <div className="max-lg:col-span-2">
                <dt>Notes</dt>
                <dd className="break-words whitespace-pre-wrap">{goal.description}</dd>
              </div>
            )}
          </dl>
        </aside>
      </div>
    </>
  );
}

function AddStep({ goalId, onAdded }: { goalId: string; onAdded: () => void }) {
  const [description, setDescription] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const text = description.trim();
    if (!text || isAdding) return;
    setIsAdding(true);
    setDescription("");
    try {
      await addStep(goalId, text);
      onAdded();
    } catch (error) {
      setDescription(text);
      toast.error((error as Error).message);
    } finally {
      setIsAdding(false);
      input.current?.focus();
    }
  };

  return (
    <form onSubmit={onSubmit} className="mt-3 flex gap-2">
      <Input
        ref={input}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        aria-label="New step"
        placeholder="Add a step"
        maxLength={300}
        autoComplete="off"
        enterKeyHint="done"
      />
      <Button type="submit" variant="outline" disabled={!description.trim() || isAdding}>
        <Plus aria-hidden /> Add
      </Button>
    </form>
  );
}

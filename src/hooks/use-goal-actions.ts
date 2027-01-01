"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteGoal, restoreGoal, updateGoal } from "@/lib/api";
import type { GoalWithProgress } from "@/types/types";

/** Goal changes that are safe to undo, so they happen at once and offer Undo. */
export function useGoalActions() {
  const router = useRouter();
  const refresh = () => startTransition(() => router.refresh());

  const run = async (action: () => Promise<void>, message: string, undo?: () => Promise<void>) => {
    try {
      await action();
      refresh();
      toast.success(message, undo && { action: { label: "Undo", onClick: () => void run(undo, "Undone") } });
      return true;
    } catch (error) {
      toast.error((error as Error).message);
      return false;
    }
  };

  const reopened = { isCompleted: false, isClosed: false };
  return {
    refresh,
    complete: (goal: GoalWithProgress) =>
      run(
        () => updateGoal(goal.id, { isCompleted: true }),
        `${goal.name} completed`,
        () => updateGoal(goal.id, reopened),
      ),
    close: (goal: GoalWithProgress) =>
      run(
        () => updateGoal(goal.id, { isClosed: true }),
        `${goal.name} closed`,
        () => updateGoal(goal.id, reopened),
      ),
    reopen: (goal: GoalWithProgress) => run(() => updateGoal(goal.id, reopened), `${goal.name} reopened`),
    remove: (goal: GoalWithProgress) =>
      run(
        () => deleteGoal(goal.id),
        `${goal.name} deleted`,
        () => restoreGoal(goal.id),
      ),
  };
}

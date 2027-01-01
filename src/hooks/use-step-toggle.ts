"use client";

import { useOptimistic, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateStep } from "@/lib/api";
import type { GoalStep } from "@/types/types";

/** Ticks a step at once, and puts it back if the save fails. */
export function useStepToggle(step: GoalStep) {
  const router = useRouter();
  const [isCompleted, setIsCompleted] = useOptimistic(step.isCompleted);
  const [isPending, startTransition] = useTransition();

  const toggle = (next: boolean) =>
    startTransition(async () => {
      setIsCompleted(next);
      try {
        await updateStep(step.goalId, step.id, { isCompleted: next });
        // Refreshing in the same transition holds the tick until new data lands.
        startTransition(() => router.refresh());
      } catch (error) {
        toast.error((error as Error).message);
      }
    });

  return { isCompleted, isPending, toggle };
}

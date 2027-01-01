"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useStepToggle } from "@/hooks/use-step-toggle";
import { deleteStep, restoreStep, updateStep } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { GoalStep } from "@/types/types";

export function StepItem({ step, onChanged }: { step: GoalStep; onChanged: () => void }) {
  const { isCompleted, toggle } = useStepToggle(step);
  const [isEditing, setIsEditing] = useState(false);

  const save = async (description: string) => {
    setIsEditing(false);
    if (!description || description === step.description) return;
    try {
      await updateStep(step.goalId, step.id, { description });
      onChanged();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const restore = async () => {
    try {
      await restoreStep(step.goalId, step.id);
      onChanged();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const remove = async () => {
    try {
      await deleteStep(step.goalId, step.id);
      onChanged();
      toast.success("Step deleted", { action: { label: "Undo", onClick: () => void restore() } });
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <li className="group flex min-h-13 items-center gap-3 py-1.5">
      <Checkbox
        id={step.id}
        checked={isCompleted}
        onCheckedChange={(checked) => toggle(checked === true)}
        aria-label={step.description}
      />
      {isEditing ? (
        <form
          className="flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            void save(String(new FormData(event.currentTarget).get("description")).trim());
          }}
        >
          <Input
            name="description"
            aria-label="Step"
            defaultValue={step.description}
            maxLength={300}
            autoFocus
            enterKeyHint="done"
            onBlur={(event) => void save(event.target.value.trim())}
            onKeyDown={(event) => {
              if (event.key === "Escape") setIsEditing(false);
            }}
          />
        </form>
      ) : (
        <>
          <label
            htmlFor={step.id}
            className={cn("min-w-0 flex-1 cursor-pointer py-1.5 break-words", isCompleted && "text-muted-foreground line-through")}
          >
            {step.description}
          </label>
          <div className="-mr-3 flex shrink-0 text-muted-foreground transition-opacity [@media(hover:hover)]:mr-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
            <Button variant="ghost" size="icon" aria-label={`Edit step: ${step.description}`} onClick={() => setIsEditing(true)}>
              <Pencil aria-hidden />
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Delete step: ${step.description}`} onClick={remove}>
              <Trash2 aria-hidden />
            </Button>
          </div>
        </>
      )}
    </li>
  );
}

"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useSave } from "@/hooks/use-save";
import { createGoal, updateGoal } from "@/lib/api";
import { dueDatePresets } from "@/lib/dates";
import { createGoalSchema, type CreateGoalInput } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import type { GoalWithProgress } from "@/types/types";

interface GoalFormProps {
  /** The goal to edit. Leave out to create one. */
  goal?: GoalWithProgress;
  defaults?: { groupId?: string; categoryId?: string };
  onClose: () => void;
}

export function GoalForm({ goal, defaults, onClose }: GoalFormProps) {
  const { groups, categories, today } = useWorkspace();
  const router = useRouter();
  const { save, error } = useSave();
  const stepList = useRef<HTMLOListElement>(null);

  const form = useForm<CreateGoalInput, unknown, z.output<typeof createGoalSchema>>({
    resolver: zodResolver(createGoalSchema),
    defaultValues: {
      name: goal?.name ?? "",
      description: goal?.description ?? "",
      startAt: goal?.startAt ?? today,
      endAt: goal?.endAt ?? "",
      groupId: goal?.groupId ?? defaults?.groupId ?? groups[0]?.id ?? "",
      categoryId: goal?.categoryId ?? defaults?.categoryId ?? null,
      // Steps of an existing goal are edited on the goal itself.
      steps: goal ? [] : [{ description: "" }],
    },
  });
  const { register, control, handleSubmit, setValue, watch, formState } = form;
  const { errors } = formState;
  const steps = useFieldArray({ control, name: "steps" });
  const dueDate = watch("endAt");

  // In a shared group, a goal can carry a category that belongs to someone else.
  const categoryOptions =
    goal?.category && !categories.some((category) => category.id === goal.categoryId)
      ? [goal.category, ...categories]
      : categories;

  const focusStep = (index: number) =>
    requestAnimationFrame(() => stepList.current?.querySelectorAll("input")[index]?.focus());

  const onStepKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === "Enter" && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      if (!event.currentTarget.value.trim()) return;
      steps.insert(index + 1, { description: "" }, { shouldFocus: false });
      focusStep(index + 1);
    } else if (event.key === "Backspace" && !event.currentTarget.value && steps.fields.length > 1) {
      event.preventDefault();
      steps.remove(index);
      focusStep(Math.max(0, index - 1));
    }
  };

  /** Pasting a list adds one step per line. */
  const onStepPaste = (event: ClipboardEvent<HTMLInputElement>, index: number) => {
    const lines = event.clipboardData
      .getData("text")
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim())
      .filter(Boolean);
    if (lines.length < 2 || event.currentTarget.value) return;
    event.preventDefault();
    steps.remove(index);
    steps.insert(index, lines.map((description) => ({ description })), { shouldFocus: false });
    focusStep(index + lines.length - 1);
  };

  const onSubmit = handleSubmit(({ steps: newSteps, ...fields }) =>
    save(
      async () => {
        if (!goal) return (await createGoal({ ...fields, steps: newSteps })).id;
        await updateGoal(goal.id, fields);
        return goal.id;
      },
      (id) => {
        if (goal) toast.success("Goal updated");
        else toast.success("Goal created", { action: { label: "View", onClick: () => router.push(`/goals/${id}`) } });
        onClose();
      },
    ),
  );

  return (
    <FormDialog
      title={goal ? "Edit goal" : "New goal"}
      submitLabel={goal ? "Save changes" : "Create goal"}
      isSubmitting={formState.isSubmitting}
      isDirty={formState.isDirty}
      error={error}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <Field label="What do you want to achieve?" error={errors.name?.message}>
        <Input autoFocus autoComplete="off" {...register("name")} />
      </Field>

      <div>
        <div className="grid grid-cols-2 gap-3 max-[22rem]:grid-cols-1 sm:gap-4">
          <Field label="Starts" error={errors.startAt?.message}>
            <Input type="date" {...register("startAt")} />
          </Field>
          <Field label="Due" error={errors.endAt?.message}>
            <Input type="date" {...register("endAt")} />
          </Field>
        </div>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Quick due dates">
          {dueDatePresets(today).map(({ label, date }) => (
            <button
              key={label}
              type="button"
              aria-pressed={dueDate === date}
              onClick={() => setValue("endAt", date, { shouldDirty: true, shouldValidate: true })}
              className={cn(
                "h-8 rounded-full border px-3 text-sm hover:bg-accent pointer-coarse:h-10",
                dueDate === date && "border-primary bg-selected text-selected-foreground hover:bg-selected",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Group" error={errors.groupId?.message}>
          <NativeSelect {...register("groupId")}>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.isPersonal ? "Personal (only you)" : group.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Category" note="optional" error={errors.categoryId?.message}>
          <NativeSelect {...register("categoryId", { setValueAs: (value) => value || null })}>
            <option value="">No category</option>
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>

      <Field label="Notes" note="optional" error={errors.description?.message}>
        <Textarea {...register("description")} />
      </Field>

      {!goal && (
        <fieldset>
          <legend className="text-sm font-semibold">
            Steps <span className="font-normal text-muted-foreground">(optional)</span>
          </legend>
          <p className="mt-0.5 text-sm text-muted-foreground">Press Enter for the next step, or paste a list.</p>
          <ol ref={stepList} className="mt-2 space-y-2">
            {steps.fields.map((field, index) => (
              <li key={field.id} className="flex gap-1">
                <Input
                  aria-label={`Step ${index + 1}`}
                  enterKeyHint="next"
                  autoComplete="off"
                  aria-invalid={errors.steps?.[index] ? true : undefined}
                  {...register(`steps.${index}.description`)}
                  onKeyDown={(event) => onStepKeyDown(event, index)}
                  onPaste={(event) => onStepPaste(event, index)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove step ${index + 1}`}
                  onClick={() => steps.remove(index)}
                >
                  <X aria-hidden />
                </Button>
              </li>
            ))}
          </ol>
          {errors.steps && (
            <p className="mt-1.5 text-sm text-destructive">
              {errors.steps.message ?? errors.steps.root?.message ?? "Keep each step under 300 characters"}
            </p>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-2 text-primary"
            onClick={() => steps.append({ description: "" })}
          >
            <Plus aria-hidden /> Add step
          </Button>
        </fieldset>
      )}
    </FormDialog>
  );
}

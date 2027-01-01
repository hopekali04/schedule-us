"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Field } from "@/components/ui/field";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { useSave } from "@/hooks/use-save";
import { createCategory, updateCategory } from "@/lib/api";
import { createCategorySchema, type CreateCategoryInput } from "@/lib/schemas";
import type { Category } from "@/types/types";

const COLORS = [
  { value: "#0077c5", name: "Blue" },
  { value: "#00819c", name: "Teal" },
  { value: "#2ca01c", name: "Green" },
  { value: "#b25e09", name: "Amber" },
  { value: "#d4380d", name: "Orange" },
  { value: "#c9007a", name: "Pink" },
  { value: "#8a3fa0", name: "Purple" },
  { value: "#6b6c72", name: "Grey" },
];

export function CategoryForm({ category, onClose }: { category?: Category; onClose: () => void }) {
  const { save, error } = useSave();
  const { register, handleSubmit, formState } = useForm<
    CreateCategoryInput,
    unknown,
    z.output<typeof createCategorySchema>
  >({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      color: category?.color ?? COLORS[0].value,
    },
  });

  // Keep a colour picked before this palette existed.
  const colors = COLORS.some((color) => color.value === category?.color) || !category
    ? COLORS
    : [{ value: category.color, name: "Current colour" }, ...COLORS];

  const onSubmit = handleSubmit((values) =>
    save(
      async () => {
        if (category) await updateCategory(category.id, values);
        else await createCategory(values);
      },
      () => {
        toast.success(category ? "Category updated" : `${values.name} created`);
        onClose();
      },
    ),
  );

  return (
    <FormDialog
      title={category ? "Edit category" : "New category"}
      submitLabel={category ? "Save changes" : "Create category"}
      isSubmitting={formState.isSubmitting}
      isDirty={formState.isDirty}
      error={error}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <Field label="Name" error={formState.errors.name?.message}>
        <Input autoFocus {...register("name")} />
      </Field>
      <Field label="Description" note="optional" error={formState.errors.description?.message}>
        <Input {...register("description")} />
      </Field>
      <fieldset>
        <legend className="text-sm font-semibold">Colour</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {colors.map(({ value, name }) => (
            <label key={value} title={name} className="relative">
              <input type="radio" value={value} className="peer sr-only" {...register("color")} />
              <span
                className="block size-9 cursor-pointer rounded-full border-4 border-background ring-2 ring-transparent peer-checked:ring-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring"
                style={{ backgroundColor: value }}
              />
              <span className="sr-only">{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </FormDialog>
  );
}

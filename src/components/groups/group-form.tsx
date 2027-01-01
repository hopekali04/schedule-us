"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Field } from "@/components/ui/field";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSave } from "@/hooks/use-save";
import { createGroup, updateGroup } from "@/lib/api";
import { createGroupSchema, type CreateGroupInput } from "@/lib/schemas";
import type { Group } from "@/types/types";

export function GroupForm({ group, onClose }: { group?: Group; onClose: () => void }) {
  const router = useRouter();
  const { save, error } = useSave();
  const { register, handleSubmit, formState } = useForm<CreateGroupInput, unknown, z.output<typeof createGroupSchema>>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: { name: group?.name ?? "", description: group?.description ?? "" },
  });

  const onSubmit = handleSubmit((values) =>
    group
      ? save(
          () => updateGroup(group.id, values),
          () => {
            toast.success("Group updated");
            onClose();
          },
        )
      : save(
          () => createGroup(values),
          ({ id }) => {
            toast.success(`${values.name} created`);
            onClose();
            router.push(`/groups/${id}`);
          },
        ),
  );

  return (
    <FormDialog
      title={group ? "Edit group" : "New group"}
      submitLabel={group ? "Save changes" : "Create group"}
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
        <Textarea {...register("description")} />
      </Field>
    </FormDialog>
  );
}

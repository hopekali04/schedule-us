"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useSave } from "@/hooks/use-save";
import { updateProfile } from "@/lib/api";
import { updateProfileSchema, type UpdateProfileInput } from "@/lib/schemas";
import type { CurrentUser } from "@/types/types";

export function ProfileForm({ user }: { user: CurrentUser }) {
  const { save, error } = useSave();
  const { register, handleSubmit, reset, formState } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { firstName: user.firstName, lastName: user.lastName },
  });

  const onSubmit = handleSubmit((values) =>
    save(
      () => updateProfile(values),
      () => {
        reset(values);
        toast.success("Name saved");
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-lg space-y-5">
      <p className="text-muted-foreground">Members of your groups see this name in chat and member lists.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" error={formState.errors.firstName?.message}>
          <Input autoComplete="given-name" {...register("firstName")} />
        </Field>
        <Field label="Last name" error={formState.errors.lastName?.message}>
          <Input autoComplete="family-name" {...register("lastName")} />
        </Field>
      </div>
      <Field label="Email" hint="This is how you sign in, so it can't be changed here.">
        <Input value={user.email} readOnly className="bg-secondary" />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={!formState.isDirty || formState.isSubmitting}>
        Save name
      </Button>
    </form>
  );
}

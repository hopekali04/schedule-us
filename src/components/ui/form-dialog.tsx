"use client";

import type { FormEventHandler, ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";

interface FormDialogProps {
  title: string;
  submitLabel: string;
  isSubmitting: boolean;
  /** With unsaved changes, a stray click outside won't close the dialog. */
  isDirty: boolean;
  error?: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Fills the screen on phones, with the submit button in a header that stays put:
 * a button at the bottom would end up under the on-screen keyboard.
 */
export function FormDialog(props: FormDialogProps) {
  const { title, submitLabel, isSubmitting, isDirty, error, onSubmit, onClose, children } = props;
  const submit = isSubmitting ? "Saving…" : submitLabel;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        onInteractOutside={(event) => {
          if (isDirty || isSubmitting) event.preventDefault();
        }}
        className="block p-0 max-sm:inset-0 max-sm:max-h-none max-sm:max-w-none max-sm:translate-none max-sm:rounded-none max-sm:border-0"
      >
        <form onSubmit={onSubmit} noValidate>
          <div className="flex flex-wrap items-center gap-2 max-sm:sticky max-sm:top-0 max-sm:z-10 max-sm:border-b max-sm:bg-background max-sm:py-2 max-sm:pr-4 max-sm:pl-2 sm:px-6 sm:pt-5">
            <DialogTitle className="min-w-0 flex-1 truncate max-sm:text-lg">{title}</DialogTitle>
            <DialogClose asChild>
              <Button type="button" variant="ghost" size="icon" aria-label="Close" className="max-sm:order-first sm:-mr-2">
                <X aria-hidden className="size-5" />
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting} className="sm:hidden">
              {submit}
            </Button>
            {error && (
              <p role="alert" className="w-full text-sm text-destructive">
                {error}
              </p>
            )}
          </div>

          <div className="space-y-5 px-4 pt-5 pb-[calc(env(safe-area-inset-bottom)+2rem)] sm:px-6 sm:pt-4 sm:pb-6">
            {children}
            <DialogFooter className="max-sm:hidden">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {submit}
              </Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

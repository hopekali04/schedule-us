"use client";

import type { ComponentProps } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";

type Dialog = Parameters<ReturnType<typeof useWorkspace>["open"]>[0];

/** Lets server-rendered pages open an app-wide dialog. */
export function OpenDialogButton({ dialog, ...props }: { dialog: Dialog } & ComponentProps<typeof Button>) {
  const { open } = useWorkspace();
  return <Button onClick={() => open(dialog)} {...props} />;
}

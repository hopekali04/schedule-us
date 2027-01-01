"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CategoryForm } from "@/components/categories/category-form";
import { GoalForm } from "@/components/goals/goal-form";
import { GroupForm } from "@/components/groups/group-form";
import { CommandPalette } from "@/components/layout/command-palette";
import type { Category, CurrentUser, GoalWithProgress, Group } from "@/types/types";

export interface WorkspaceData {
  user: CurrentUser;
  groups: Group[];
  categories: Category[];
  goals: GoalWithProgress[];
  today: string;
}

type OpenDialog =
  | { type: "goal"; goal?: GoalWithProgress; defaults?: { groupId?: string; categoryId?: string } }
  | { type: "group"; group?: Group }
  | { type: "category"; category?: Category }
  | { type: "search" };

interface Workspace extends WorkspaceData {
  /** Opens one of the app-wide dialogs from anywhere. */
  open: (dialog: OpenDialog) => void;
}

const WorkspaceContext = createContext<Workspace | null>(null);

export function useWorkspace(): Workspace {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return workspace;
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

export function WorkspaceProvider({ children, ...data }: WorkspaceData & { children: ReactNode }) {
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const close = useCallback(() => setDialog(null), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setDialog((current) => (current ? (current.type === "search" ? null : current) : { type: "search" }));
      } else if (
        event.key.toLowerCase() === "n" &&
        !(event.ctrlKey || event.metaKey || event.altKey) &&
        !isTyping(event.target) &&
        !document.querySelector('[role="dialog"], [role="menu"]')
      ) {
        event.preventDefault();
        setDialog({ type: "goal" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const { user, groups, categories, goals, today } = data;
  const workspace = useMemo(
    () => ({ user, groups, categories, goals, today, open: setDialog }),
    [user, groups, categories, goals, today],
  );

  return (
    <WorkspaceContext.Provider value={workspace}>
      {children}
      {dialog?.type === "goal" && <GoalForm goal={dialog.goal} defaults={dialog.defaults} onClose={close} />}
      {dialog?.type === "group" && <GroupForm group={dialog.group} onClose={close} />}
      {dialog?.type === "category" && <CategoryForm category={dialog.category} onClose={close} />}
      <CommandPalette isOpen={dialog?.type === "search"} onClose={close} />
    </WorkspaceContext.Provider>
  );
}

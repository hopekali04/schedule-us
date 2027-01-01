import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { OpenDialogButton } from "@/components/layout/open-dialog-button";
import { isActive } from "@/lib/goal-progress";
import { listGoals } from "@/lib/server/goals";
import { listGroups } from "@/lib/server/groups";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Groups" };

export default async function GroupsPage() {
  const userId = await requirePageUser();
  const [groups, goals] = await Promise.all([listGroups(userId), listGoals(userId)]);

  return (
    <>
      <PageHeader
        title="Groups"
        description="Everyone in a group can see and update its goals."
        actions={<OpenDialogButton dialog={{ type: "group" }}>New group</OpenDialogButton>}
      />
      <ul className="divide-y border-y">
        {groups.map((group) => {
          const active = goals.filter((goal) => goal.groupId === group.id && isActive(goal));
          const overdue = active.filter((goal) => goal.status === "Overdue").length;
          return (
            <li key={group.id} className="relative flex items-center justify-between gap-4 py-4 sm:gap-6 sm:px-2 hover:bg-accent">
              <div className="min-w-0">
                <Link href={`/groups/${group.id}`} className="font-semibold after:absolute after:inset-0">
                  {group.name}
                </Link>
                {group.description && <p className="line-clamp-1 text-sm text-muted-foreground">{group.description}</p>}
              </div>
              <div className="shrink-0 text-right text-sm">
                <p>{active.length === 1 ? "1 active goal" : `${active.length} active goals`}</p>
                {overdue > 0 && <p className="font-semibold text-destructive">{overdue} overdue</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ChatRoom } from "@/components/chat/chat-room";
import { GoalList } from "@/components/goals/goal-list";
import { GroupActions } from "@/components/groups/group-actions";
import { GroupMembers } from "@/components/groups/group-members";
import { OpenDialogButton } from "@/components/layout/open-dialog-button";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { isActive } from "@/lib/goal-progress";
import { listMessages } from "@/lib/server/chat";
import { listGoals } from "@/lib/server/goals";
import { getGroup, listMembers } from "@/lib/server/groups";
import { orNotFound } from "@/lib/server/page";
import { getToday, requirePageUser } from "@/lib/server/session";
import { cn } from "@/lib/utils";
import type { Group } from "@/types/types";

export const metadata: Metadata = { title: "Group" };

const TABS = ["goals", "chat", "members"] as const;
const LABELS = { goals: "Goals", chat: "Chat", members: "Members" };

interface Props {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export default async function GroupPage({ params, searchParams }: Props) {
  const userId = await requirePageUser();
  const group = await orNotFound(getGroup(userId, (await params).groupId));
  const requested = (await searchParams).tab;
  const tab = (!group.isPersonal && TABS.find((candidate) => candidate === requested)) || "goals";

  return (
    <>
      <PageHeader
        title={group.name}
        // The chat needs the height on a phone, and the goals tab shows this too.
        description={tab === "chat" ? undefined : group.description}
        actions={!group.isPersonal && <GroupActions group={group} isOwner={group.createdBy === userId} />}
      />
      {!group.isPersonal && (
        <nav aria-label="Group" className="mb-6 flex gap-4 border-b sm:gap-6">
          {TABS.map((candidate) => (
            <Link
              key={candidate}
              href={candidate === "goals" ? `/groups/${group.id}` : `/groups/${group.id}?tab=${candidate}`}
              aria-current={candidate === tab ? "page" : undefined}
              className={cn(
                "-mb-px flex h-11 min-w-11 items-center justify-center border-b-[3px] border-transparent font-semibold text-muted-foreground hover:text-foreground",
                candidate === tab && "border-primary text-foreground",
              )}
            >
              {LABELS[candidate]}
            </Link>
          ))}
        </nav>
      )}
      {tab === "goals" && <GroupGoals userId={userId} group={group} />}
      {tab === "chat" && <ChatRoom groupId={group.id} initialMessages={await listMessages(userId, group.id)} />}
      {tab === "members" && <GroupMembers group={group} members={await listMembers(userId, group.id)} />}
    </>
  );
}

async function GroupGoals({ userId, group }: { userId: string; group: Group }) {
  const [allGoals, today] = await Promise.all([listGoals(userId), getToday()]);
  const goals = allGoals.filter((goal) => goal.groupId === group.id);
  const active = goals.filter(isActive);
  const done = goals.filter((goal) => !isActive(goal));
  const newGoal = (
    <OpenDialogButton dialog={{ type: "goal", defaults: { groupId: group.id } }}>New goal here</OpenDialogButton>
  );

  if (goals.length === 0) {
    return (
      <EmptyState title="No goals yet" action={newGoal}>
        {group.isPersonal
          ? "Goals you add here stay private to you."
          : "Goals you add here are shared with everyone in the group."}
      </EmptyState>
    );
  }

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Active</h2>
          {newGoal}
        </div>
        {active.length > 0 ? (
          <GoalList goals={active} today={today} />
        ) : (
          <p className="text-muted-foreground">Everything here is done.</p>
        )}
      </section>
      {done.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold">Done</h2>
          <GoalList goals={done} today={today} />
        </section>
      )}
    </div>
  );
}

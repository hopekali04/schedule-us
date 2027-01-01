import { listGoals } from "@/lib/server/goals";
import { getGroup } from "@/lib/server/groups";
import { orNotFound } from "@/lib/server/page";
import { requirePageUser } from "@/lib/server/session";
import GroupPageClient from "./GroupPageClient";

export default async function GroupPage({ params }: { params: Promise<{ groupId: string }> }) {
  const userId = await requirePageUser();
  const { groupId } = await params;
  const [group, goals] = await Promise.all([
    orNotFound(getGroup(userId, groupId)),
    listGoals(userId),
  ]);

  return (
    <GroupPageClient
      initialGroup={group}
      initialGoals={goals.filter((goal) => goal.groupId === groupId)}
    />
  );
}

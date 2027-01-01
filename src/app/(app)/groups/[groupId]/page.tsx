import { listCategories } from "@/lib/server/categories";
import { listGoals } from "@/lib/server/goals";
import { getGroup } from "@/lib/server/groups";
import { orNotFound } from "@/lib/server/page";
import { requirePageUser } from "@/lib/server/session";
import GroupPageClient from "./GroupPageClient";

export default async function GroupPage({ params }: { params: Promise<{ groupId: string }> }) {
  const userId = await requirePageUser();
  const { groupId } = await params;
  const [group, goals, categories] = await Promise.all([
    orNotFound(getGroup(userId, groupId)),
    listGoals(userId),
    listCategories(userId),
  ]);

  return (
    <GroupPageClient
      initialGroup={group}
      initialGoals={goals.filter((goal) => goal.groupId === groupId)}
      initialCategories={categories}
    />
  );
}

import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { listGoals } from "@/lib/server/goals";
import { listGroups } from "@/lib/server/groups";
import { requirePageUser } from "@/lib/server/session";
import { getCurrentUser } from "@/lib/server/users";

export default async function DashboardPage() {
  const userId = await requirePageUser();
  const [goals, groups, user] = await Promise.all([
    listGoals(userId),
    listGroups(userId),
    getCurrentUser(userId),
  ]);

  return <DashboardClient initialGoals={goals} initialGroups={groups} currentUser={user} />;
}

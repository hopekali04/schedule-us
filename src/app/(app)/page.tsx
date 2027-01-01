import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { listCategories } from "@/lib/server/categories";
import { listGoals } from "@/lib/server/goals";
import { listGroups } from "@/lib/server/groups";
import { requirePageUser } from "@/lib/server/session";
import { getCurrentUser } from "@/lib/server/users";

export default async function DashboardPage() {
  const userId = await requirePageUser();
  const [goals, groups, categories, user] = await Promise.all([
    listGoals(userId),
    listGroups(userId),
    listCategories(userId),
    getCurrentUser(userId),
  ]);

  return <DashboardClient initialGoals={goals} initialGroups={groups} initialCategories={categories} currentUser={user} />;
}

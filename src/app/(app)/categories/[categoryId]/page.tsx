import { isActive } from "@/lib/goal-progress";
import { getCategory } from "@/lib/server/categories";
import { listGoals } from "@/lib/server/goals";
import { orNotFound } from "@/lib/server/page";
import { requirePageUser } from "@/lib/server/session";
import { CategoryDetailClient } from "./CategoryDetailClient";

export default async function CategoryPage({ params }: { params: Promise<{ categoryId: string }> }) {
  const userId = await requirePageUser();
  const { categoryId } = await params;
  const [category, allGoals] = await Promise.all([
    orNotFound(getCategory(userId, categoryId)),
    listGoals(userId),
  ]);
  const goals = allGoals.filter((goal) => goal.categoryId === categoryId);
  const active = goals.filter(isActive).length;

  return (
    <CategoryDetailClient
      category={category}
      goalsCount={{ total: goals.length, active, completed: goals.length - active }}
    />
  );
}

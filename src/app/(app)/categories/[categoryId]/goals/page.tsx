import { getCategory } from "@/lib/server/categories";
import { listGoals } from "@/lib/server/goals";
import { orNotFound } from "@/lib/server/page";
import { requirePageUser } from "@/lib/server/session";
import { CategoryGoalsClient } from "./CategoryGoalsClient";

export default async function CategoryGoalsPage({ params }: { params: Promise<{ categoryId: string }> }) {
  const userId = await requirePageUser();
  const { categoryId } = await params;
  const [category, goals] = await Promise.all([orNotFound(getCategory(userId, categoryId)), listGoals(userId)]);
  return <CategoryGoalsClient category={category} goals={goals.filter((goal) => goal.categoryId === categoryId)} />;
}

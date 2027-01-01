import type { Metadata } from "next";
import { CategoryList } from "@/components/categories/category-list";
import { OpenDialogButton } from "@/components/layout/open-dialog-button";
import { PageHeader } from "@/components/layout/page-header";
import { isActive } from "@/lib/goal-progress";
import { listCategories, listDeletedCategories } from "@/lib/server/categories";
import { listGoals } from "@/lib/server/goals";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const userId = await requirePageUser();
  const [categories, deleted, goals] = await Promise.all([
    listCategories(userId),
    listDeletedCategories(userId),
    listGoals(userId),
  ]);
  const activeCounts: Record<string, number> = {};
  for (const goal of goals.filter(isActive)) {
    if (goal.categoryId) activeCounts[goal.categoryId] = (activeCounts[goal.categoryId] ?? 0) + 1;
  }

  return (
    <>
      <PageHeader
        title="Categories"
        description="Sort your goals by area of life or work.."
        actions={<OpenDialogButton dialog={{ type: "category" }}>New category</OpenDialogButton>}
      />
      <CategoryList categories={categories} deleted={deleted} activeCounts={activeCounts} />
    </>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CategoryDot } from "@/components/goals/category-dot";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { deleteCategory, restoreCategory } from "@/lib/api";
import type { Category } from "@/types/types";

interface CategoryListProps {
  categories: Category[];
  deleted: Category[];
  activeCounts: Record<string, number>;
}

export function CategoryList({ categories, deleted, activeCounts }: CategoryListProps) {
  const router = useRouter();
  const { open } = useWorkspace();

  const restore = async (category: Category) => {
    try {
      await restoreCategory(category.id);
      router.refresh();
      toast.success(`${category.name} restored`);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const remove = async (category: Category) => {
    try {
      await deleteCategory(category.id);
      router.refresh();
      toast.success(`${category.name} deleted`, { action: { label: "Undo", onClick: () => void restore(category) } });
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <>
      {categories.length > 0 ? (
        <ul className="divide-y border-y">
          {categories.map((category) => (
            <li key={category.id} className="relative flex items-center gap-3 py-3 sm:gap-4 sm:px-2 hover:bg-accent">
              <CategoryDot color={category.color} className="size-3.5" />
              <div className="min-w-0 flex-1">
                <Link href={`/goals?category=${category.id}`} className="font-semibold after:absolute after:inset-0">
                  {category.name}
                </Link>
                {category.description && (
                  <p className="truncate text-sm text-muted-foreground">{category.description}</p>
                )}
              </div>
              <span className="text-sm text-muted-foreground max-sm:hidden">
                {activeCounts[category.id] === 1 ? "1 active goal" : `${activeCounts[category.id] ?? 0} active goals`}
              </span>
              <div className="relative flex text-muted-foreground">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit ${category.name}`}
                  onClick={() => open({ type: "category", category })}
                >
                  <Pencil aria-hidden />
                </Button>
                <Button variant="ghost" size="icon" aria-label={`Delete ${category.name}`} onClick={() => remove(category)}>
                  <Trash2 aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No categories yet"
          action={<Button onClick={() => open({ type: "category" })}>New category</Button>}
        >
          Try a few broad ones, such as Work, Health and Money. Their colours show up across your goals and year plan.
        </EmptyState>
      )}

      {deleted.length > 0 && (
        <details className="mt-10">
          <summary className="w-fit cursor-pointer py-2 font-semibold text-muted-foreground hover:text-foreground">
            Deleted categories ({deleted.length})
          </summary>
          <ul className="mt-3 divide-y border-y">
            {deleted.map((category) => (
              <li key={category.id} className="flex items-center gap-4 px-2 py-2">
                <CategoryDot color={category.color} className="size-3.5" />
                <span className="min-w-0 flex-1 truncate">{category.name}</span>
                <Button variant="outline" size="sm" onClick={() => restore(category)}>
                  Restore
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

"use client";

import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { GoalList } from "@/components/goals/goal-list";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { isActive } from "@/lib/goal-progress";
import { cn } from "@/lib/utils";
import type { GoalWithProgress } from "@/types/types";

const VIEWS: { id: string; label: string; matches: (goal: GoalWithProgress) => boolean }[] = [
  { id: "active", label: "Active", matches: isActive },
  { id: "attention", label: "Needs attention", matches: (goal) => goal.status === "Overdue" || goal.status === "At Risk" },
  { id: "done", label: "Done", matches: (goal) => !isActive(goal) },
  { id: "all", label: "All", matches: () => true },
];

const SORTS: Record<string, { label: string; compare: (a: GoalWithProgress, b: GoalWithProgress) => number }> = {
  due: { label: "Due date", compare: (a, b) => a.endAt.localeCompare(b.endAt) },
  name: { label: "Name", compare: (a, b) => a.name.localeCompare(b.name) },
  progress: { label: "Least progress", compare: (a, b) => a.progressPercentage - b.progressPercentage },
};

/** Filters live in the URL, so a view can be bookmarked and Back works. */
export function GoalBrowser({ goals }: { goals: GoalWithProgress[] }) {
  const { groups, categories, today, open } = useWorkspace();
  const params = useSearchParams();
  const pathname = usePathname();

  const query = params.get("q") ?? "";
  const groupId = params.get("group") ?? "";
  const categoryId = params.get("category") ?? "";
  const view = VIEWS.find((candidate) => candidate.id === params.get("view")) ?? VIEWS[0];
  const sort = SORTS[params.get("sort") ?? ""] ? (params.get("sort") as string) : "due";

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    // Filtering happens here in the browser, so skip a server round trip.
    window.history.replaceState(null, "", next.size > 0 ? `${pathname}?${next}` : pathname);
  };

  const groupNames = useMemo(() => new Map(groups.map((group) => [group.id, group.name])), [groups]);
  const inScope = goals.filter(
    (goal) =>
      (!groupId || goal.groupId === groupId) &&
      (!categoryId || (categoryId === "none" ? !goal.categoryId : goal.categoryId === categoryId)) &&
      `${goal.name} ${goal.description}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const visible = inScope.filter(view.matches).sort(SORTS[sort].compare);
  const newGoal = () =>
    open({ type: "goal", defaults: { groupId: groupId || undefined, categoryId: categoryId === "none" ? undefined : categoryId || undefined } });

  if (goals.length === 0) {
    return (
      <EmptyState title="Set your first goal" action={<Button onClick={newGoal}>New goal</Button>}>
        Give it a due date and a few small steps. Your next step will show up on the overview.
      </EmptyState>
    );
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1 max-sm:basis-full">
          <Search aria-hidden className="absolute inset-y-0 left-3 my-auto size-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Filter goals by name or notes"
            placeholder="Filter by name or notes"
            value={query}
            onChange={(event) => setParam("q", event.target.value)}
            className="pl-9"
          />
        </div>
        <NativeSelect aria-label="Group" value={groupId} onChange={(event) => setParam("group", event.target.value)} className="w-44 max-sm:w-auto max-sm:flex-1">
          <option value="">All groups</option>
          {groups.map((group) => (
            <option key={group.id} value={group.id}>{group.name}</option>
          ))}
        </NativeSelect>
        <NativeSelect aria-label="Category" value={categoryId} onChange={(event) => setParam("category", event.target.value)} className="w-44 max-sm:w-auto max-sm:flex-1">
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
          <option value="none">No category</option>
        </NativeSelect>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div role="group" aria-label="Show" className="flex gap-5 overflow-x-auto max-sm:-mx-4 max-sm:px-4">
          {VIEWS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.id === view.id}
              onClick={() => setParam("view", option.id === "active" ? "" : option.id)}
              className={cn(
                "h-11 min-w-11 border-b-[3px] border-transparent font-semibold whitespace-nowrap text-muted-foreground hover:text-foreground focus-visible:-outline-offset-2",
                option.id === view.id && "border-primary text-foreground",
              )}
            >
              {option.label} <span className="font-normal tabular-nums">{inScope.filter(option.matches).length}</span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-muted-foreground">
          Sort by
          <select
            value={sort}
            onChange={(event) => setParam("sort", event.target.value === "due" ? "" : event.target.value)}
            className="rounded-sm bg-background font-semibold text-foreground pointer-coarse:h-10 pointer-coarse:text-base"
          >
            {Object.entries(SORTS).map(([id, { label }]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {visible.length > 0 ? (
        <GoalList goals={visible} today={today} groupNames={groupNames} />
      ) : (
        <div className="border-y px-2 py-10">
          <p className="font-semibold">No goals match.</p>
          <p className="text-muted-foreground">Try another view, or clear the filters.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => window.history.replaceState(null, "", pathname)}>
            Clear filters
          </Button>
        </div>
      )}
    </>
  );
}

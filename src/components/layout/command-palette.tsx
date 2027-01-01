"use client";

import { Command } from "cmdk";
import { FolderPlus, Plus, Tag, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { useWorkspace } from "@/components/layout/workspace";
import { CategoryDot } from "@/components/goals/category-dot";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const itemClass =
  "flex min-h-10 pointer-coarse:min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-1.5 data-[selected=true]:bg-selected data-[selected=true]:text-selected-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground";
const groupClass =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground";

export function CommandPalette({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const { goals, groups, categories, open } = useWorkspace();

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  const actions: { label: string; icon: LucideIcon; run: () => void }[] = [
    { label: "New goal", icon: Plus, run: () => open({ type: "goal" }) },
    { label: "New group", icon: FolderPlus, run: () => open({ type: "group" }) },
    { label: "New category", icon: Tag, run: () => open({ type: "category" }) },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        showCloseButton={false}
        aria-describedby={undefined}
        className="top-3 translate-y-0 gap-0 overflow-hidden p-0 sm:top-[12vh] sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <Command label="Search" loop>
          <Command.Input
            placeholder="Search or jump to"
            className="h-14 w-full border-b bg-transparent px-5 text-base outline-none placeholder:text-muted-foreground"
          />
          <Command.List className="max-h-[min(42dvh,420px)] overscroll-contain sm:max-h-[min(60vh,420px)] overflow-y-auto p-2">
            <Command.Empty className="px-3 py-8 text-muted-foreground">
              Nothing matches. Check the spelling or try fewer words.
            </Command.Empty>
            <Command.Group heading="Actions" className={groupClass}>
              {actions.map(({ label, icon: Icon, run }) => (
                <Command.Item key={label} value={label} onSelect={run} className={itemClass}>
                  <Icon aria-hidden /> {label}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Go to" className={groupClass}>
              {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
                <Command.Item key={href} value={`Go to ${label}`} onSelect={() => go(href)} className={itemClass}>
                  <Icon aria-hidden /> {label}
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Goals" className={groupClass}>
              {goals.map((goal) => (
                <Command.Item
                  key={goal.id}
                  value={`${goal.name} goal ${goal.id}`}
                  onSelect={() => go(`/goals/${goal.id}`)}
                  className={itemClass}
                >
                  <CategoryDot color={goal.category?.color} />
                  <span className="truncate">{goal.name}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Groups" className={groupClass}>
              {groups.map((group) => (
                <Command.Item
                  key={group.id}
                  value={`${group.name} group ${group.id}`}
                  onSelect={() => go(`/groups/${group.id}`)}
                  className={itemClass}
                >
                  <span className="truncate">{group.name}</span>
                </Command.Item>
              ))}
            </Command.Group>
            <Command.Group heading="Categories" className={groupClass}>
              {categories.map((category) => (
                <Command.Item
                  key={category.id}
                  value={`${category.name} category ${category.id}`}
                  onSelect={() => go(`/goals?category=${category.id}`)}
                  className={itemClass}
                >
                  <CategoryDot color={category.color} />
                  <span className="truncate">{category.name}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

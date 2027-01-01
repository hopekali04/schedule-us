"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { useWorkspace } from "@/components/layout/workspace";
import { cn } from "@/lib/utils";

const linkClass = (isCurrent: boolean) =>
  cn(
    "flex h-9 items-center gap-3 rounded-md px-3 font-semibold hover:bg-accent [&_svg]:size-[18px] [&_svg]:shrink-0",
    isCurrent && "bg-selected text-selected-foreground hover:bg-selected",
  );

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { groups, open } = useWorkspace();
  const current = (isCurrent: boolean) => (isCurrent ? ("page" as const) : undefined);

  return (
    <nav aria-label="Main" className="flex flex-col gap-6 p-3">
      <ul className="space-y-0.5">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          // A group's own link is highlighted below, so "Groups" isn't as well.
          const isCurrent = href === "/" || href === "/groups" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} onClick={onNavigate} aria-current={current(isCurrent)} className={linkClass(isCurrent)}>
                <Icon aria-hidden /> {label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div>
        <div className="flex h-9 items-center justify-between pl-3">
          <h2 className="text-sm font-semibold text-muted-foreground">Your groups</h2>
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              open({ type: "group" });
            }}
            aria-label="New group"
            title="New group"
            className="grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Plus aria-hidden className="size-4" />
          </button>
        </div>
        <ul className="space-y-0.5">
          {groups.map((group) => {
            const href = `/groups/${group.id}`;
            const isCurrent = pathname === href;
            return (
              <li key={group.id}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={current(isCurrent)}
                  className={cn(linkClass(isCurrent), "font-normal")}
                >
                  <span className="truncate">{group.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

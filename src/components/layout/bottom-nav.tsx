"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/layout/nav-items";
import { cn } from "@/lib/utils";

/** Main navigation on phones and tablets, within reach of a thumb. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 h-(--bottom-nav) border-t bg-background px-[env(safe-area-inset-left)] pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="mx-auto flex h-full max-w-xl">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const isCurrent = href === "/" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-0.5 text-xs font-semibold whitespace-nowrap text-muted-foreground focus-visible:-outline-offset-2",
                  isCurrent && "text-primary",
                )}
              >
                <Icon aria-hidden className="size-[22px]" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

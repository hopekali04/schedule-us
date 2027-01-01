import { AppHeader } from "@/components/layout/app-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { TimeZoneCookie } from "@/components/layout/time-zone-cookie";
import { WorkspaceProvider } from "@/components/layout/workspace";
import { listCategories } from "@/lib/server/categories";
import { listGoals } from "@/lib/server/goals";
import { listGroups } from "@/lib/server/groups";
import { getToday, requirePageUser } from "@/lib/server/session";
import { getCurrentUser } from "@/lib/server/users";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const userId = await requirePageUser();
  const [user, groups, categories, goals, today] = await Promise.all([
    getCurrentUser(userId),
    listGroups(userId),
    listCategories(userId),
    listGoals(userId),
    getToday(),
  ]);

  return (
    <WorkspaceProvider user={user} groups={groups} categories={categories} goals={goals} today={today}>
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground focus:translate-y-0"
      >
        Skip to content
      </a>
      <AppHeader />
      <div className="flex">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 overflow-y-auto border-r bg-sidebar lg:block">
          <SidebarNav />
        </aside>
        <main id="content" tabIndex={-1} className="min-w-0 flex-1 px-4 pt-6 pb-[calc(var(--bottom-nav)+2rem)] outline-none sm:px-8 sm:pt-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
      <BottomNav />
      <TimeZoneCookie />
    </WorkspaceProvider>
  );
}

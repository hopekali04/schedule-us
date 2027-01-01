import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { YearPlan } from "@/components/plan/year-plan";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { listGoals } from "@/lib/server/goals";
import { listGroups } from "@/lib/server/groups";
import { getToday, requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Year plan" };

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const userId = await requirePageUser();
  const [goals, groups, today, { year: requested }] = await Promise.all([
    listGoals(userId),
    listGroups(userId),
    getToday(),
    searchParams,
  ]);
  const year = /^20\d\d$/.test(requested ?? "") ? Number(requested) : Number(today.slice(0, 4));

  return (
    <>
      <PageHeader
        title={`${year} plan`}
        description="When each goal runs, and how far along it is."
        actions={
          <>
            <Button asChild variant="outline" size="icon">
              <Link href={`/plan?year=${year - 1}`} aria-label={`Show ${year - 1}`}>
                <ChevronLeft aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" size="icon">
              <Link href={`/plan?year=${year + 1}`} aria-label={`Show ${year + 1}`}>
                <ChevronRight aria-hidden />
              </Link>
            </Button>
          </>
        }
      />
      <YearPlan goals={goals} groups={groups} year={year} today={today} />
    </>
  );
}

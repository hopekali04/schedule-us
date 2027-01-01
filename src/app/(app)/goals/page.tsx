import type { Metadata } from "next";
import { Suspense } from "react";
import { GoalBrowser } from "@/components/goals/goal-browser";
import { PageHeader } from "@/components/layout/page-header";
import { listGoals } from "@/lib/server/goals";
import { requirePageUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Goals" };

export default async function GoalsPage() {
  const goals = await listGoals(await requirePageUser());
  return (
    <>
      <PageHeader title="Goals" />
      <Suspense>
        <GoalBrowser goals={goals} />
      </Suspense>
    </>
  );
}

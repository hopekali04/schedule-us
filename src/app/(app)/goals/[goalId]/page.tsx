import type { Metadata } from "next";
import { GoalDetail } from "@/components/goals/goal-detail";
import { getGoal } from "@/lib/server/goals";
import { orNotFound } from "@/lib/server/page";
import { getToday, requirePageUser } from "@/lib/server/session";

interface Props {
  params: Promise<{ goalId: string }>;
}

export const metadata: Metadata = { title: "Goal" };

export default async function GoalPage({ params }: Props) {
  const userId = await requirePageUser();
  const [goal, today] = await Promise.all([orNotFound(getGoal(userId, (await params).goalId)), getToday()]);
  return <GoalDetail goal={goal} today={today} />;
}

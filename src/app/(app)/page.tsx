import { Overview } from "@/components/overview/overview";
import { todayIn } from "@/lib/dates";
import { completedByWeek } from "@/lib/overview";
import { listGoals } from "@/lib/server/goals";
import { getTimeZone, getToday, requirePageUser } from "@/lib/server/session";

export default async function OverviewPage() {
  const [goals, today, timeZone] = await Promise.all([listGoals(await requirePageUser()), getToday(), getTimeZone()]);
  const completedOn = goals
    .flatMap((goal) => goal.steps)
    .filter((step) => step.completedAt)
    .map((step) => todayIn(timeZone, new Date(step.completedAt!)));

  return <Overview goals={goals} today={today} weeks={completedByWeek(completedOn, today)} />;
}

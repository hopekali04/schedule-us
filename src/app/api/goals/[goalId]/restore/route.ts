import { restoreGoal } from "@/lib/server/goals";
import { authedRoute } from "@/lib/server/route";

export const POST = authedRoute<{ goalId: string }>(({ userId, params }) => restoreGoal(userId, params.goalId));

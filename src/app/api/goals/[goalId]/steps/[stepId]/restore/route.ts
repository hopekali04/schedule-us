import { restoreStep } from "@/lib/server/goals";
import { authedRoute } from "@/lib/server/route";

export const POST = authedRoute<{ goalId: string; stepId: string }>(({ userId, params }) =>
  restoreStep(userId, params.goalId, params.stepId),
);

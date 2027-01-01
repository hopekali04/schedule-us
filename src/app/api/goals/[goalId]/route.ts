import { updateGoalSchema } from "@/lib/schemas";
import { deleteGoal, getGoal, updateGoal } from "@/lib/server/goals";
import { authedRoute } from "@/lib/server/route";

type Params = { goalId: string };

export const GET = authedRoute<Params>(({ userId, params }) => getGoal(userId, params.goalId));

export const PATCH = authedRoute<Params>(async ({ userId, params, body }) =>
  updateGoal(userId, params.goalId, await body(updateGoalSchema)),
);

export const DELETE = authedRoute<Params>(({ userId, params }) => deleteGoal(userId, params.goalId));

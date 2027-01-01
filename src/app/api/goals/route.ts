import { createGoalSchema } from "@/lib/schemas";
import { createGoal, listGoals } from "@/lib/server/goals";
import { authedRoute } from "@/lib/server/route";

export const GET = authedRoute(({ userId }) => listGoals(userId));

export const POST = authedRoute(async ({ userId, body }) => createGoal(userId, await body(createGoalSchema)), 201);

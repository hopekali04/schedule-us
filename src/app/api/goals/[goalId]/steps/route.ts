import { createStepSchema } from "@/lib/schemas";
import { addStep } from "@/lib/server/goals";
import { authedRoute } from "@/lib/server/route";

export const POST = authedRoute<{ goalId: string }>(
  async ({ userId, params, body }) => addStep(userId, params.goalId, (await body(createStepSchema)).description),
  201,
);

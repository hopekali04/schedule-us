import { updateStepSchema } from "@/lib/schemas";
import { deleteStep, updateStep } from "@/lib/server/goals";
import { authedRoute } from "@/lib/server/route";

type Params = { goalId: string; stepId: string };

export const PATCH = authedRoute<Params>(async ({ userId, params, body }) =>
  updateStep(userId, params.goalId, params.stepId, await body(updateStepSchema)),
);

export const DELETE = authedRoute<Params>(({ userId, params }) => deleteStep(userId, params.goalId, params.stepId));

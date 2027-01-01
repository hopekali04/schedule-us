import { updateGroupSchema } from "@/lib/schemas";
import { deleteGroup, updateGroup } from "@/lib/server/groups";
import { authedRoute } from "@/lib/server/route";

type Params = { groupId: string };

export const PATCH = authedRoute<Params>(async ({ userId, params, body }) =>
  updateGroup(userId, params.groupId, await body(updateGroupSchema)),
);

export const DELETE = authedRoute<Params>(({ userId, params }) => deleteGroup(userId, params.groupId));

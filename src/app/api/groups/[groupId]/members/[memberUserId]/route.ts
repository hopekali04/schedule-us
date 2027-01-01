import { removeMember } from "@/lib/server/groups";
import { authedRoute } from "@/lib/server/route";

export const DELETE = authedRoute<{ groupId: string; memberUserId: string }>(({ userId, params }) =>
  removeMember(userId, params.groupId, params.memberUserId),
);

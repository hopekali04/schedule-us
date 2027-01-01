import { listMembers } from "@/lib/server/groups";
import { authedRoute } from "@/lib/server/route";

// People join through invites, so there is no endpoint that adds someone
// to a group without their consent.
export const GET = authedRoute<{ groupId: string }>(({ userId, params }) => listMembers(userId, params.groupId));

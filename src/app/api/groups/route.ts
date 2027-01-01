import { createGroupSchema } from "@/lib/schemas";
import { createGroup, listGroups } from "@/lib/server/groups";
import { authedRoute } from "@/lib/server/route";

export const GET = authedRoute(({ userId }) => listGroups(userId));

export const POST = authedRoute(async ({ userId, body }) => createGroup(userId, await body(createGroupSchema)), 201);

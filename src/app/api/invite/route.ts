import { respondToInviteSchema } from "@/lib/schemas";
import { respondToInvite } from "@/lib/server/invites";
import { authedRoute } from "@/lib/server/route";

export const POST = authedRoute(async ({ userId, body }) => {
  const { token, action } = await body(respondToInviteSchema);
  return respondToInvite(userId, token, action);
});

import { chatMessageSchema } from "@/lib/schemas";
import { listMessages, sendMessage } from "@/lib/server/chat";
import { authedRoute } from "@/lib/server/route";

type Params = { groupId: string };

export const GET = authedRoute<Params>(({ userId, params }) => listMessages(userId, params.groupId));

export const POST = authedRoute<Params>(
  async ({ userId, params, body }) => sendMessage(userId, params.groupId, (await body(chatMessageSchema)).message),
  201,
);

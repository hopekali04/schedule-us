import { sendInviteEmail } from "@/lib/mailer";
import { emailSchema } from "@/lib/schemas";
import { createInvite } from "@/lib/server/invites";
import { authedRoute } from "@/lib/server/route";

export const POST = authedRoute<{ groupId: string }>(async ({ userId, params, body, request }) => {
  const { email } = await body(emailSchema);
  const { token, groupName } = await createInvite(userId, params.groupId, email);
  const inviteLink = `${request.nextUrl.origin}/invite/${token}`;

  // The link still works without the email, so a mail failure isn't an error.
  const emailSent = await sendInviteEmail({ to: email, groupName, inviteLink }).then(
    () => true,
    (error) => {
      console.error("Could not send invite email:", error);
      return false;
    },
  );
  return { inviteLink, emailSent };
}, 201);

import "server-only";
import { Resend } from "resend";

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

interface InviteEmail {
  to: string;
  groupName: string;
  inviteLink: string;
}

export async function sendInviteEmail({ to, groupName, inviteLink }: InviteEmail): Promise<void> {
  // Checked here rather than at import so a missing key only affects email.
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set");

  const { error } = await new Resend(apiKey).emails.send({
    // Resend's shared sender only delivers to your own address. Set EMAIL_FROM
    // to an address on a verified domain to reach anyone else.
    from: process.env.EMAIL_FROM || "Schedule Us <onboarding@resend.dev>",
    to: [to],
    subject: `Join ${groupName} on Schedule Us`,
    text: `You've been invited to join ${groupName} on Schedule Us.\n\nView the invite: ${inviteLink}\n\nThe link works for 7 days. If you weren't expecting this, you can ignore it.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#393a3d">
        <h1 style="font-size:22px">Join ${escapeHtml(groupName)}</h1>
        <p>You've been invited to work on shared goals in Schedule Us.</p>
        <p style="margin:28px 0">
          <a href="${inviteLink}" style="background:#0077c5;color:#fff;padding:12px 20px;border-radius:4px;text-decoration:none">View invite</a>
        </p>
        <p style="font-size:13px;color:#6b6c72">The link works for 7 days. If you weren't expecting this, you can ignore it.</p>
      </div>`,
  });
  if (error) throw new Error(error.message);
}

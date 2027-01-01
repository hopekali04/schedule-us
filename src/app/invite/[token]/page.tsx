import { redirect } from "next/navigation";
import { AppError } from "@/lib/server/errors";
import { getInvite } from "@/lib/server/invites";
import { getUserId } from "@/lib/server/session";
import { InvitePageClient } from "./InvitePageClient";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [invite, userId] = await Promise.all([
    getInvite(token).catch((error) => {
      if (error instanceof AppError) return error;
      throw error;
    }),
    getUserId(),
  ]);

  if (invite instanceof AppError) redirect(invite.status === 410 ? "/invite/expired" : "/invite/invalid");
  return <InvitePageClient invite={invite} isSignedIn={userId !== null} />;
}

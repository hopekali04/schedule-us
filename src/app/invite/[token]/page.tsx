import type { Metadata } from "next";
import Link from "next/link";
import { InviteResponse } from "@/components/groups/invite-response";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { AppError } from "@/lib/server/errors";
import { getInvite } from "@/lib/server/invites";
import { getUserId } from "@/lib/server/session";

export const metadata: Metadata = { title: "Group invite", robots: { index: false } };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [invite, userId] = await Promise.all([
    getInvite(token).catch((error) => {
      if (error instanceof AppError) return error;
      throw error;
    }),
    getUserId(),
  ]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-12 sm:py-20">
      <Wordmark className="text-3xl" />
      <div className="mt-10">
        {invite instanceof AppError ? (
          <>
            <h1 className="text-2xl font-bold">{invite.message}</h1>
            <p className="mt-2 text-muted-foreground">Ask the person who invited you for a new link.</p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/">Go to Schedule Us</Link>
            </Button>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold">Join {invite.group.name}</h1>
            {invite.group.description && <p className="mt-2">{invite.group.description}</p>}
            <p className="mt-2 mb-6 text-muted-foreground">
              Members can see and update this group&apos;s goals and take part in its chat.
            </p>
            <InviteResponse token={token} isSignedIn={userId !== null} />
          </>
        )}
      </div>
    </main>
  );
}

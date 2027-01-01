"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { respondToInvite } from "@/lib/api";

export function InviteResponse({ token, isSignedIn }: { token: string; isSignedIn: boolean }) {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string>();

  if (!isSignedIn) {
    const next = `?next=${encodeURIComponent(`/invite/${token}`)}`;
    return (
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href={`/auth/signup${next}`}>Create an account to join</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/auth/signin${next}`}>Sign in</Link>
        </Button>
      </div>
    );
  }

  const respond = async (action: "accept" | "decline") => {
    setIsBusy(true);
    setError(undefined);
    try {
      const { groupId } = await respondToInvite(token, action);
      window.location.assign(groupId ? `/groups/${groupId}` : "/");
    } catch (caught) {
      setError((caught as Error).message);
      setIsBusy(false);
    }
  };

  return (
    <>
      <div className="flex gap-3">
        <Button onClick={() => respond("accept")} disabled={isBusy}>
          Join group
        </Button>
        <Button variant="outline" onClick={() => respond("decline")} disabled={isBusy}>
          Decline
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  );
}

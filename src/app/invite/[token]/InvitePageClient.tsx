"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { respondToInvite } from "@/lib/api";
import type { InviteDetails } from "@/types/types";

export function InvitePageClient({ invite, isSignedIn }: { invite: InviteDetails; isSignedIn: boolean }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const next = `?next=${encodeURIComponent(`/invite/${invite.token}`)}`;

  const respond = async (action: "accept" | "decline") => {
    setIsProcessing(true);
    try {
      const { groupId } = await respondToInvite(invite.token, action);
      router.push(groupId ? `/groups/${groupId}` : "/");
      router.refresh();
    } catch (error) {
      toast({ title: "Error", description: (error as Error).message, variant: "destructive" });
      setIsProcessing(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-lg border p-6 space-y-6">
        <div>
          <h1 className="text-xl font-semibold">Join {invite.group.name}</h1>
          {invite.group.description && <p className="mt-1 text-muted-foreground">{invite.group.description}</p>}
        </div>
        {isSignedIn ? (
          <div className="flex gap-2">
            <Button onClick={() => respond("accept")} disabled={isProcessing}>Join group</Button>
            <Button variant="outline" onClick={() => respond("decline")} disabled={isProcessing}>Decline</Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button asChild><Link href={`/auth/signin${next}`}>Sign in to join</Link></Button>
            <Button asChild variant="outline"><Link href={`/auth/signup${next}`}>Create an account</Link></Button>
          </div>
        )}
      </div>
    </main>
  );
}

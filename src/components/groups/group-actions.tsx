"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteGroup, removeGroupMember } from "@/lib/api";
import type { Group } from "@/types/types";

export function GroupActions({ group, isOwner }: { group: Group; isOwner: boolean }) {
  const router = useRouter();
  const { user, open } = useWorkspace();
  const [isConfirming, setIsConfirming] = useState(false);

  const leave = async () => {
    if (isOwner) await deleteGroup(group.id);
    else await removeGroupMember(group.id, user.uid);
    toast.success(isOwner ? `${group.name} deleted` : `You left ${group.name}`);
    router.push("/groups");
    router.refresh();
  };

  return (
    <>
      {isOwner && (
        <Button variant="outline" onClick={() => open({ type: "group", group })}>
          Edit
        </Button>
      )}
      <Button variant="ghost" onClick={() => setIsConfirming(true)}>
        {isOwner ? "Delete" : "Leave"}
      </Button>
      {isConfirming && (
        <ConfirmDialog
          title={isOwner ? `Delete ${group.name}?` : `Leave ${group.name}?`}
          confirmLabel={isOwner ? "Delete group" : "Leave group"}
          onConfirm={leave}
          onClose={() => setIsConfirming(false)}
        >
          {isOwner
            ? "Its goals and chat will disappear for every member. You can't undo this."
            : "You'll lose access to its goals and chat. To come back you'll need a new invite."}
        </ConfirmDialog>
      )}
    </>
  );
}

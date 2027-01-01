"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useWorkspace } from "@/components/layout/workspace";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { inviteToGroup, removeGroupMember } from "@/lib/api";
import type { Group, GroupMember } from "@/types/types";

export function GroupMembers({ group, members }: { group: Group; members: GroupMember[] }) {
  const router = useRouter();
  const { user } = useWorkspace();
  const [removing, setRemoving] = useState<GroupMember | null>(null);
  const isOwner = group.createdBy === user.uid;

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section>
        <h2 className="mb-3 text-lg font-bold">{members.length === 1 ? "1 member" : `${members.length} members`}</h2>
        <ul className="divide-y border-y">
          {members.map((member) => (
            <li key={member.userId} className="flex min-h-16 items-center justify-between gap-4 py-2">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {member.name}
                  {member.userId === user.uid && <span className="font-normal text-muted-foreground"> (you)</span>}
                </p>
                {member.name !== member.email && <p className="truncate text-sm text-muted-foreground">{member.email}</p>}
              </div>
              {member.isOwner ? (
                <span className="text-sm text-muted-foreground">Owner</span>
              ) : (
                isOwner && (
                  <Button variant="ghost" size="sm" onClick={() => setRemoving(member)}>
                    Remove
                  </Button>
                )
              )}
            </li>
          ))}
        </ul>
      </section>
      <InviteForm groupId={group.id} />
      {removing && (
        <ConfirmDialog
          title={`Remove ${removing.name}?`}
          confirmLabel="Remove"
          onConfirm={async () => {
            await removeGroupMember(group.id, removing.userId);
            toast.success(`${removing.name} removed`);
            setRemoving(null);
            router.refresh();
          }}
          onClose={() => setRemoving(null)}
        >
          They&apos;ll lose access to this group&apos;s goals and chat. You can invite them again later.
        </ConfirmDialog>
      )}
    </div>
  );
}

function InviteForm({ groupId }: { groupId: string }) {
  const [invite, setInvite] = useState<{ email: string; inviteLink: string; emailSent: boolean }>();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string>();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email"));
    setIsSending(true);
    setError(undefined);
    try {
      setInvite({ email, ...(await inviteToGroup(groupId, email)) });
      form.reset();
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setIsSending(false);
    }
  };

  const copy = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Invite link copied");
    } catch {
      toast.error("Couldn't copy. Select the link and copy it yourself.");
    }
  };

  return (
    <section>
      <h2 className="mb-3 text-lg font-bold">Invite someone</h2>
      <form onSubmit={onSubmit} noValidate className="space-y-3">
        <Field label="Email" error={error}>
          <Input name="email" type="email" autoComplete="off" />
        </Field>
        <Button type="submit" disabled={isSending}>
          {isSending ? "Creating invite…" : "Send invite"}
        </Button>
      </form>
      {invite && (
        <div role="status" className="mt-6 space-y-3 rounded-lg bg-secondary p-4">
          <p>
            {invite.emailSent
              ? `We emailed ${invite.email}. You can also share this link yourself.`
              : `We couldn't email ${invite.email}, so send them this link yourself.`}
          </p>
          <Input readOnly aria-label="Invite link" value={invite.inviteLink} onFocus={(event) => event.target.select()} />
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => copy(invite.inviteLink)}>
              Copy link
            </Button>
            <span className="text-sm text-muted-foreground">Works once, for 7 days</span>
          </div>
        </div>
      )}
    </section>
  );
}

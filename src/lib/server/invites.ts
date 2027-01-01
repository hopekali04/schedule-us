import "server-only";
import { randomBytes } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { AppError } from "@/lib/server/errors";
import { isLive } from "@/lib/server/firestore";
import { getSharedGroup } from "@/lib/server/groups";
import type { InviteDetails } from "@/types/types";

const invites = adminDb.collection("group_invites");
const EXPIRES_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

export async function createInvite(userId: string, groupId: string, email: string) {
  const group = await getSharedGroup(userId, groupId);
  const token = randomBytes(24).toString("base64url");
  await invites.add({
    groupId,
    email,
    invitedBy: userId,
    token,
    status: "pending",
    expiresAt: new Date(Date.now() + EXPIRES_AFTER_MS),
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  return { token, groupName: group.name };
}

const pendingInvite = (token: string) =>
  invites.where("token", "==", token).where("status", "==", "pending").limit(1);

/** Anyone holding the link may see what it is for. */
export async function getInvite(token: string): Promise<InviteDetails> {
  const [invite] = (await pendingInvite(token).get()).docs;
  if (!invite) throw new AppError(404, "This invite link isn't valid or has already been used.");
  if (invite.get("expiresAt").toDate() < new Date()) throw new AppError(410, "This invite has expired.");

  const group = await adminDb.collection("groups").doc(invite.get("groupId")).get();
  if (!isLive(group)) throw new AppError(404, "This group no longer exists.");
  return {
    token,
    email: invite.get("email"),
    group: { id: group.id, name: group.get("name"), description: group.get("description") ?? "" },
  };
}

/** Responds by token, so only someone who was given the link can join. */
export async function respondToInvite(userId: string, token: string, action: "accept" | "decline") {
  const { group } = await getInvite(token);
  const members = adminDb.collection("group_members");

  await adminDb.runTransaction(async (transaction) => {
    const [invite] = (await transaction.get(pendingInvite(token))).docs;
    if (!invite) throw new AppError(409, "This invite has already been used.");
    const existing = await transaction.get(
      members.where("groupId", "==", group.id).where("userId", "==", userId).where("deletedAt", "==", null).limit(1),
    );

    if (action === "accept" && existing.empty) {
      transaction.set(members.doc(), {
        groupId: group.id,
        userId,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        deletedAt: null,
      });
    }
    transaction.update(invite.ref, {
      status: action === "accept" ? "accepted" : "declined",
      processedBy: userId,
      processedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
  return { groupId: action === "accept" ? group.id : null };
}

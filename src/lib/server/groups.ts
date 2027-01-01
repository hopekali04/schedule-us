import "server-only";
import { cache } from "react";
import { type DocumentSnapshot, FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { PERSONAL_GROUP_NAME } from "@/lib/schemas";
import { AppError } from "@/lib/server/errors";
import { getLiveDocs, isLive } from "@/lib/server/firestore";
import { displayName } from "@/lib/server/users";
import type { Group, GroupMember } from "@/types/types";

const groups = adminDb.collection("groups");
const members = adminDb.collection("group_members");

function toGroup(doc: DocumentSnapshot): Group {
  const isPersonal = doc.get("name") === PERSONAL_GROUP_NAME;
  return {
    id: doc.id,
    name: isPersonal ? "Personal" : doc.get("name"),
    description: isPersonal ? "Only you can see these goals." : (doc.get("description") ?? ""),
    createdBy: doc.get("createdBy"),
    isPersonal,
  };
}

const membershipQuery = (groupId: string, userId: string) =>
  members.where("groupId", "==", groupId).where("userId", "==", userId).where("deletedAt", "==", null);

/** The groups a user belongs to: personal first, then by name. */
export const listGroups = cache(async (userId: string): Promise<Group[]> => {
  const memberships = await members.where("userId", "==", userId).where("deletedAt", "==", null).get();
  const docs = await getLiveDocs("groups", memberships.docs.map((doc) => doc.get("groupId")));
  return docs
    .map(toGroup)
    .sort((a, b) => Number(b.isPersonal) - Number(a.isPersonal) || a.name.localeCompare(b.name));
});

/** Loads a group the user belongs to. Others get the same 404 as a missing one. */
export async function getGroup(userId: string, groupId: string): Promise<Group> {
  const [doc, membership] = await Promise.all([
    groups.doc(groupId).get(),
    membershipQuery(groupId, userId).limit(1).get(),
  ]);
  if (!isLive(doc) || membership.empty) throw new AppError(404, "Group not found");
  return toGroup(doc);
}

async function getSharedGroup(userId: string, groupId: string): Promise<Group> {
  const group = await getGroup(userId, groupId);
  if (group.isPersonal) throw new AppError(400, "Your personal group can't be shared or changed.");
  return group;
}

async function getOwnedGroup(userId: string, groupId: string): Promise<Group> {
  const group = await getSharedGroup(userId, groupId);
  if (group.createdBy !== userId) throw new AppError(403, "Only the group owner can do that.");
  return group;
}

export { getSharedGroup };

export async function createGroup(userId: string, input: { name: string; description: string }) {
  const ref = groups.doc();
  const batch = adminDb.batch();
  const stamps = {
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    deletedAt: null,
  };
  batch.set(ref, { ...input, createdBy: userId, ...stamps });
  batch.set(members.doc(), { groupId: ref.id, userId, ...stamps });
  await batch.commit();
  return { id: ref.id };
}

export async function updateGroup(userId: string, groupId: string, input: { name?: string; description?: string }) {
  await getOwnedGroup(userId, groupId);
  await groups.doc(groupId).update({ ...input, updatedAt: FieldValue.serverTimestamp() });
}

/** Hides the group and, with it, its goals and chat. */
export async function deleteGroup(userId: string, groupId: string) {
  await getOwnedGroup(userId, groupId);
  await groups.doc(groupId).update({ deletedAt: FieldValue.serverTimestamp() });
}

export async function listMembers(userId: string, groupId: string): Promise<GroupMember[]> {
  const group = await getGroup(userId, groupId);
  const memberships = await members.where("groupId", "==", groupId).where("deletedAt", "==", null).get();
  const users = await getLiveDocs("users", memberships.docs.map((doc) => doc.get("userId")));
  return users
    .map((user) => ({
      userId: user.id,
      name: displayName(user),
      email: user.get("email") ?? "",
      isOwner: user.id === group.createdBy,
    }))
    .sort((a, b) => Number(b.isOwner) - Number(a.isOwner) || a.name.localeCompare(b.name));
}

/** Owners can remove anyone but themselves; everyone else can only leave. */
export async function removeMember(userId: string, groupId: string, memberId: string) {
  const group = await getSharedGroup(userId, groupId);
  if (memberId === group.createdBy) {
    throw new AppError(400, "The owner can't leave the group. Delete the group instead.");
  }
  if (memberId !== userId && group.createdBy !== userId) {
    throw new AppError(403, "Only the group owner can remove other members.");
  }
  const memberships = await membershipQuery(groupId, memberId).get();
  if (memberships.empty) throw new AppError(404, "That person isn't in this group.");
  await Promise.all(memberships.docs.map((doc) => doc.ref.delete()));
}

import "server-only";
import { cache } from "react";
import { type DocumentSnapshot, FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { PERSONAL_GROUP_NAME } from "@/lib/schemas";
import { AppError } from "@/lib/server/errors";
import type { CurrentUser } from "@/types/types";

const users = adminDb.collection("users");

export function displayName(user: DocumentSnapshot): string {
  const name = [user.get("firstName"), user.get("lastName")].filter(Boolean).join(" ");
  return name || user.get("email") || "Unknown member";
}

export const getCurrentUser = cache(async (userId: string): Promise<CurrentUser> => {
  const doc = await users.doc(userId).get();
  if (!doc.exists) throw new AppError(404, "Account not found");
  return {
    uid: doc.id,
    email: doc.get("email") ?? "",
    firstName: doc.get("firstName") ?? "",
    lastName: doc.get("lastName") ?? "",
    displayName: displayName(doc),
  };
});

export async function updateProfile(userId: string, input: { firstName: string; lastName: string }) {
  await users.doc(userId).update({ ...input, updatedAt: FieldValue.serverTimestamp() });
}

/** Creates the account record and its personal group on first sign-in. */
export async function ensureUser(identity: { uid: string; email?: string; name?: string }) {
  const userRef = users.doc(identity.uid);
  await adminDb.runTransaction(async (transaction) => {
    if ((await transaction.get(userRef)).exists) return;
    if (!identity.email) throw new AppError(400, "This account has no email address.");

    const [firstName = "", ...rest] = (identity.name ?? "").trim().split(/\s+/);
    const stamps = {
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      deletedAt: null,
    };
    const groupRef = adminDb.collection("groups").doc();
    transaction.set(userRef, {
      email: identity.email,
      firstName,
      lastName: rest.join(" "),
      isActive: true,
      ...stamps,
    });
    transaction.set(groupRef, {
      name: PERSONAL_GROUP_NAME,
      description: "Personal goals for this user.",
      createdBy: identity.uid,
      ...stamps,
    });
    transaction.set(adminDb.collection("group_members").doc(), {
      userId: identity.uid,
      groupId: groupRef.id,
      ...stamps,
    });
  });
}

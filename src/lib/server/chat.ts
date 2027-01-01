import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { toIso } from "@/lib/server/firestore";
import { getGroup } from "@/lib/server/groups";
import { getCurrentUser } from "@/lib/server/users";
import type { ChatMessage } from "@/types/types";

const messages = adminDb.collection("chat_messages");

/** The latest 100 messages, oldest first. */
export async function listMessages(userId: string, groupId: string): Promise<ChatMessage[]> {
  await getGroup(userId, groupId);
  const snapshot = await messages
    .where("groupId", "==", groupId)
    .where("deletedAt", "==", null)
    .orderBy("createdAt", "desc")
    .limit(100)
    .get();
  return snapshot.docs
    .map((doc) => ({
      id: doc.id,
      userId: doc.get("userId"),
      userDisplayName: doc.get("userDisplayName"),
      message: doc.get("message"),
      createdAt: toIso(doc.get("createdAt")) ?? "",
    }))
    .reverse();
}

export async function sendMessage(userId: string, groupId: string, message: string) {
  const [user] = await Promise.all([getCurrentUser(userId), getGroup(userId, groupId)]);
  const ref = await messages.add({
    groupId,
    userId,
    userDisplayName: user.displayName,
    message,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    deletedAt: null,
  });
  return { id: ref.id };
}

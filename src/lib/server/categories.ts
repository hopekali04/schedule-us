import "server-only";
import { cache } from "react";
import { type DocumentSnapshot, FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { AppError } from "@/lib/server/errors";
import { toIso } from "@/lib/server/firestore";
import type { Category } from "@/types/types";

const categories = adminDb.collection("categories");
const FALLBACK_COLOR = "#6b6c72";

export function toCategory(doc: DocumentSnapshot): Category {
  return {
    id: doc.id,
    name: doc.get("name"),
    description: doc.get("description") ?? "",
    color: doc.get("color") || FALLBACK_COLOR,
    deletedAt: toIso(doc.get("deletedAt")),
  };
}

/** Every category the user owns, including deleted ones, by name. */
const listAll = cache(async (userId: string): Promise<Category[]> => {
  const snapshot = await categories.where("userId", "==", userId).get();
  return snapshot.docs.map(toCategory).sort((a, b) => a.name.localeCompare(b.name));
});

export async function listCategories(userId: string): Promise<Category[]> {
  return (await listAll(userId)).filter((category) => !category.deletedAt);
}

export async function listDeletedCategories(userId: string): Promise<Category[]> {
  return (await listAll(userId)).filter((category) => category.deletedAt);
}

/** Someone else's category gets the same 404 as a missing one. */
async function getOwned(userId: string, categoryId: string, { deleted = false } = {}): Promise<Category> {
  const doc = await categories.doc(categoryId).get();
  if (!doc.exists || doc.get("userId") !== userId || Boolean(doc.get("deletedAt")) !== deleted) {
    throw new AppError(404, "Category not found");
  }
  return toCategory(doc);
}

export const getCategory = (userId: string, categoryId: string) => getOwned(userId, categoryId);

export async function createCategory(userId: string, input: Pick<Category, "name" | "description" | "color">) {
  const ref = await categories.add({
    ...input,
    userId,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    deletedAt: null,
  });
  return { id: ref.id };
}

export async function updateCategory(
  userId: string,
  categoryId: string,
  input: Partial<Pick<Category, "name" | "description" | "color">>,
) {
  await getOwned(userId, categoryId);
  await categories.doc(categoryId).update({ ...input, updatedAt: FieldValue.serverTimestamp() });
}

/** Goals keep their link, so restoring the category brings it back on them. */
export async function deleteCategory(userId: string, categoryId: string) {
  await getOwned(userId, categoryId);
  await categories.doc(categoryId).update({ deletedAt: FieldValue.serverTimestamp() });
}

export async function restoreCategory(userId: string, categoryId: string) {
  await getOwned(userId, categoryId, { deleted: true });
  await categories.doc(categoryId).update({ deletedAt: null, updatedAt: FieldValue.serverTimestamp() });
}

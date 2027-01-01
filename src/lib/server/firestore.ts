import "server-only";
import type { DocumentSnapshot, Query, QueryDocumentSnapshot } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";

/** Firestore allows at most 30 values in an `in` filter. */
const IN_LIMIT = 30;

/** Runs an `in` query of any size by splitting it into parallel chunks. */
export async function queryIn(base: Query, field: string, values: string[]): Promise<QueryDocumentSnapshot[]> {
  const unique = [...new Set(values)];
  const chunks: string[][] = [];
  for (let i = 0; i < unique.length; i += IN_LIMIT) chunks.push(unique.slice(i, i + IN_LIMIT));
  const snapshots = await Promise.all(chunks.map((chunk) => base.where(field, "in", chunk).get()));
  return snapshots.flatMap((snapshot) => snapshot.docs);
}

/** Loads documents by id, skipping missing and soft-deleted ones. */
export async function getLiveDocs(collection: string, ids: string[]): Promise<DocumentSnapshot[]> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return [];
  const docs = await adminDb.getAll(...unique.map((id) => adminDb.collection(collection).doc(id)));
  return docs.filter(isLive);
}

export function isLive(doc: DocumentSnapshot): boolean {
  return doc.exists && !doc.get("deletedAt");
}

/** Reads a Timestamp (or anything older data may hold) as an ISO string. */
export function toIso(value: unknown): string | null {
  if (!value) return null;
  const date =
    typeof value === "object" && "toDate" in value
      ? (value as { toDate: () => Date }).toDate()
      : new Date(value as string);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

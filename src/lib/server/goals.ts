import "server-only";
import { cache } from "react";
import { type DocumentSnapshot, FieldValue } from "firebase-admin/firestore";
import type { z } from "zod";
import { fromUtcDate, toUtcDate } from "@/lib/dates";
import { adminDb } from "@/lib/firebase-admin";
import { calculateGoalProgress } from "@/lib/goal-progress";
import type { createGoalSchema, updateGoalSchema } from "@/lib/schemas";
import { getCategory, toCategory } from "@/lib/server/categories";
import { AppError } from "@/lib/server/errors";
import { getLiveDocs, isLive, queryIn, toIso } from "@/lib/server/firestore";
import { getGroup, listGroups } from "@/lib/server/groups";
import { getToday } from "@/lib/server/session";
import type { GoalStep, GoalWithProgress } from "@/types/types";

const goals = adminDb.collection("goals");
const steps = adminDb.collection("goal_steps");

function toStep(doc: DocumentSnapshot): GoalStep {
  return {
    id: doc.id,
    goalId: doc.get("goalId"),
    description: doc.get("description"),
    stepNumber: doc.get("stepNumber") ?? 0,
    isCompleted: doc.get("isCompleted") === true,
    completedAt: toIso(doc.get("completedAt")),
  };
}

const toCalendarDate = (value: unknown) => toIso(value)?.slice(0, 10) ?? fromUtcDate(new Date());

/** Adds steps, category and progress to goal documents. */
async function hydrate(docs: DocumentSnapshot[]): Promise<GoalWithProgress[]> {
  if (docs.length === 0) return [];
  const [today, stepDocs, categoryDocs] = await Promise.all([
    getToday(),
    queryIn(steps.where("deletedAt", "==", null), "goalId", docs.map((doc) => doc.id)),
    getLiveDocs("categories", docs.map((doc) => doc.get("categoryId")).filter(Boolean)),
  ]);

  const stepsByGoal = new Map<string, GoalStep[]>();
  for (const step of stepDocs.map(toStep).sort((a, b) => a.stepNumber - b.stepNumber)) {
    stepsByGoal.set(step.goalId, [...(stepsByGoal.get(step.goalId) ?? []), step]);
  }
  const categoriesById = new Map(categoryDocs.map((doc) => [doc.id, toCategory(doc)]));

  return docs.map((doc) => {
    const category = categoriesById.get(doc.get("categoryId"));
    const goalSteps = stepsByGoal.get(doc.id) ?? [];
    const goal = {
      id: doc.id,
      name: doc.get("name"),
      description: doc.get("description") ?? "",
      startAt: toCalendarDate(doc.get("startAt")),
      endAt: toCalendarDate(doc.get("endAt")),
      groupId: doc.get("groupId"),
      categoryId: category?.id ?? null,
      isCompleted: doc.get("isCompleted") === true,
      isClosed: doc.get("isClosed") === true,
      completedAt: toIso(doc.get("completedAt")),
    };
    return {
      ...goal,
      ...calculateGoalProgress(goal, goalSteps, today),
      steps: goalSteps,
      category: category ? { id: category.id, name: category.name, color: category.color } : null,
    };
  });
}

/** Every goal in the user's groups, soonest due first. */
export const listGoals = cache(async (userId: string): Promise<GoalWithProgress[]> => {
  const groupIds = (await listGroups(userId)).map((group) => group.id);
  const docs = await queryIn(goals.where("deletedAt", "==", null), "groupId", groupIds);
  return (await hydrate(docs)).sort((a, b) => a.endAt.localeCompare(b.endAt) || a.name.localeCompare(b.name));
});

/** Loads a goal document the user may see and change, or throws a 404. */
async function getGoalDoc(userId: string, goalId: string, { deleted = false } = {}): Promise<DocumentSnapshot> {
  const doc = await goals.doc(goalId).get();
  if (!doc.exists || isLive(doc) === deleted) throw new AppError(404, "Goal not found");
  await getGroup(userId, doc.get("groupId")).catch((error) => {
    throw error instanceof AppError ? new AppError(404, "Goal not found") : error;
  });
  return doc;
}

export async function getGoal(userId: string, goalId: string): Promise<GoalWithProgress> {
  const [goal] = await hydrate([await getGoalDoc(userId, goalId)]);
  return goal;
}

export async function createGoal(userId: string, { steps: newSteps, ...input }: z.output<typeof createGoalSchema>) {
  await getGroup(userId, input.groupId);
  if (input.categoryId) await getCategory(userId, input.categoryId);

  const stamps = {
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    deletedAt: null,
  };
  const ref = goals.doc();
  const batch = adminDb.batch();
  batch.set(ref, {
    ...input,
    startAt: toUtcDate(input.startAt),
    endAt: toUtcDate(input.endAt),
    createdBy: userId,
    isCompleted: false,
    isClosed: false,
    completedAt: null,
    ...stamps,
  });
  newSteps.forEach((step, index) => {
    batch.set(steps.doc(), {
      goalId: ref.id,
      description: step.description,
      stepNumber: index + 1,
      isCompleted: false,
      completedAt: null,
      ...stamps,
    });
  });
  await batch.commit();
  return { id: ref.id };
}

export async function updateGoal(userId: string, goalId: string, input: z.output<typeof updateGoalSchema>) {
  const doc = await getGoalDoc(userId, goalId);
  const { startAt, endAt, ...rest } = input;

  if ((startAt ?? toCalendarDate(doc.get("startAt"))) > (endAt ?? toCalendarDate(doc.get("endAt")))) {
    throw new AppError(400, "The due date can't be before the start date");
  }
  if (rest.groupId && rest.groupId !== doc.get("groupId")) await getGroup(userId, rest.groupId);
  // In shared groups a goal may already carry another member's category.
  if (rest.categoryId && rest.categoryId !== doc.get("categoryId")) await getCategory(userId, rest.categoryId);

  await doc.ref.update({
    ...rest,
    ...(startAt && { startAt: toUtcDate(startAt) }),
    ...(endAt && { endAt: toUtcDate(endAt) }),
    ...(rest.isCompleted !== undefined &&
      rest.isCompleted !== doc.get("isCompleted") && {
        completedAt: rest.isCompleted ? FieldValue.serverTimestamp() : null,
      }),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

export async function deleteGoal(userId: string, goalId: string) {
  const doc = await getGoalDoc(userId, goalId);
  await doc.ref.update({ deletedAt: FieldValue.serverTimestamp() });
}

export async function restoreGoal(userId: string, goalId: string) {
  const doc = await getGoalDoc(userId, goalId, { deleted: true });
  await doc.ref.update({ deletedAt: null, updatedAt: FieldValue.serverTimestamp() });
}

export async function addStep(userId: string, goalId: string, description: string): Promise<GoalStep> {
  await getGoalDoc(userId, goalId);
  const existing = await steps.where("goalId", "==", goalId).where("deletedAt", "==", null).get();
  const stepNumber = Math.max(0, ...existing.docs.map((doc) => doc.get("stepNumber") ?? 0)) + 1;
  const ref = await steps.add({
    goalId,
    description,
    stepNumber,
    isCompleted: false,
    completedAt: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    deletedAt: null,
  });
  return { id: ref.id, goalId, description, stepNumber, isCompleted: false, completedAt: null };
}

/** Access to a goal only covers that goal's own steps. */
async function getStepDoc(
  userId: string,
  goalId: string,
  stepId: string,
  { deleted = false } = {},
): Promise<DocumentSnapshot> {
  await getGoalDoc(userId, goalId);
  const doc = await steps.doc(stepId).get();
  if (!doc.exists || isLive(doc) === deleted || doc.get("goalId") !== goalId) throw new AppError(404, "Step not found");
  return doc;
}

export async function updateStep(
  userId: string,
  goalId: string,
  stepId: string,
  input: { description?: string; isCompleted?: boolean },
) {
  const doc = await getStepDoc(userId, goalId, stepId);
  await doc.ref.update({
    ...input,
    ...(input.isCompleted !== undefined && {
      completedAt: input.isCompleted ? FieldValue.serverTimestamp() : null,
    }),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

export async function deleteStep(userId: string, goalId: string, stepId: string) {
  const doc = await getStepDoc(userId, goalId, stepId);
  await doc.ref.update({ deletedAt: FieldValue.serverTimestamp() });
}

export async function restoreStep(userId: string, goalId: string, stepId: string) {
  const doc = await getStepDoc(userId, goalId, stepId, { deleted: true });
  await doc.ref.update({ deletedAt: null });
}

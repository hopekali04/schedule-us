import { z } from "zod";
import { isCalendarDate } from "@/lib/dates";

// Shared by forms and API routes so both enforce the same rules.

/** Stored name of the private group each account gets. Never shown or accepted. */
export const PERSONAL_GROUP_NAME = "<self>";

const name = (label: string, max = 120) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `Keep this under ${max} characters`);

const description = z.string().trim().max(2000, "Keep this under 2,000 characters");
const calendarDate = (message: string) => z.string({ required_error: message }).refine(isCalendarDate, message);
const stepDescription = name("Step", 300);

const goalFields = z.object({
  name: name("Goal name"),
  description: description.default(""),
  startAt: calendarDate("Choose a start date"),
  endAt: calendarDate("Choose a due date"),
  groupId: z.string({ required_error: "Choose a group" }).min(1, "Choose a group"),
  categoryId: z.string().min(1).nullable().default(null),
});

const datesInOrder = {
  message: "The due date can't be before the start date",
  path: ["endAt"],
};

export const createGoalSchema = goalFields
  .extend({
    // The form always ends with an empty row, so blanks are dropped, not flagged.
    steps: z
      .array(z.object({ description: z.string().trim().max(300, "Keep each step under 300 characters") }))
      .default([])
      .transform((steps) => steps.filter((step) => step.description))
      .pipe(z.array(z.object({ description: z.string() })).max(50, "A goal can have up to 50 steps")),
  })
  .refine((goal) => goal.startAt <= goal.endAt, datesInOrder);

export const updateGoalSchema = z
  .object({
    name: goalFields.shape.name,
    description,
    startAt: goalFields.shape.startAt,
    endAt: goalFields.shape.endAt,
    groupId: goalFields.shape.groupId,
    categoryId: z.string().min(1).nullable(),
    isCompleted: z.boolean(),
    isClosed: z.boolean(),
  })
  .partial()
  .refine((goal) => Object.keys(goal).length > 0, "Nothing to update")
  .refine((goal) => !goal.startAt || !goal.endAt || goal.startAt <= goal.endAt, datesInOrder);

export const createStepSchema = z.object({ description: stepDescription });

export const updateStepSchema = z
  .object({ description: stepDescription, isCompleted: z.boolean() })
  .partial()
  .refine((step) => Object.keys(step).length > 0, "Nothing to update");

const groupName = name("Group name", 80).refine(
  (value) => value !== PERSONAL_GROUP_NAME,
  "Choose a different name",
);
export const createGroupSchema = z.object({ name: groupName, description: description.default("") });
export const updateGroupSchema = z.object({ name: groupName, description }).partial();

const color = z.string().regex(/^#[0-9a-f]{6}$/i, "Choose a colour");
export const createCategorySchema = z.object({
  name: name("Category name", 60),
  description: description.default(""),
  color,
});
export const updateCategorySchema = z.object({ name: name("Category name", 60), description, color }).partial();

export const emailSchema = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email address") });
export const chatMessageSchema = z.object({ message: name("Message", 1000) });
export const respondToInviteSchema = z.object({
  token: z.string().min(1),
  action: z.enum(["accept", "decline"]),
});
export const updateProfileSchema = z.object({
  firstName: z.string().trim().max(60, "Keep this under 60 characters"),
  lastName: z.string().trim().max(60, "Keep this under 60 characters"),
});

export type CreateGoalInput = z.input<typeof createGoalSchema>;
export type UpdateGoalInput = z.input<typeof updateGoalSchema>;
export type CreateGroupInput = z.input<typeof createGroupSchema>;
export type UpdateGroupInput = z.input<typeof updateGroupSchema>;
export type CreateCategoryInput = z.input<typeof createCategorySchema>;
export type UpdateCategoryInput = z.input<typeof updateCategorySchema>;
export type UpdateProfileInput = z.input<typeof updateProfileSchema>;

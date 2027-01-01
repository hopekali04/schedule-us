// Shapes sent to the browser. Everything here is plain JSON: dates are strings,
// never Firestore Timestamps, so server and client read them the same way.

export type GoalStatus =
  | "Not Started"
  | "On Track"
  | "At Risk"
  | "Overdue"
  | "Completed"
  | "Closed";

export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
  deletedAt: string | null;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  /** The private group every account gets at sign-up. */
  isPersonal: boolean;
}

export interface GroupMember {
  userId: string;
  name: string;
  email: string;
  isOwner: boolean;
}

export interface GoalStep {
  id: string;
  goalId: string;
  description: string;
  stepNumber: number;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface Goal {
  id: string;
  name: string;
  description: string;
  /** Calendar dates, YYYY-MM-DD. */
  startAt: string;
  endAt: string;
  groupId: string;
  categoryId: string | null;
  isCompleted: boolean;
  isClosed: boolean;
  completedAt: string | null;
}

export interface GoalProgress {
  status: GoalStatus;
  progressPercentage: number;
  completedSteps: number;
  totalSteps: number;
  /** Negative once the due date has passed. */
  daysLeft: number;
}

export interface GoalWithProgress extends Goal, GoalProgress {
  steps: GoalStep[];
  category: Pick<Category, "id" | "name" | "color"> | null;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userDisplayName: string;
  message: string;
  createdAt: string;
}

export interface CurrentUser {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  /** Full name, or the email address when no name is set. */
  displayName: string;
}

export interface InviteDetails {
  token: string;
  email: string;
  group: Pick<Group, "id" | "name" | "description">;
}

export type AuthScreenVariant = "signin" | "signup" | "forgot-password";

export interface AuthShellHighlight {
  title: string;
  description: string;
}

export interface AuthShellContent {
  eyebrow: string;
  title: string;
  description: string;
  highlights: AuthShellHighlight[];
}

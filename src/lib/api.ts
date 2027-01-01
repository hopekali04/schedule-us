import type {
  CreateCategoryInput,
  CreateGoalInput,
  CreateGroupInput,
  UpdateCategoryInput,
  UpdateGoalInput,
  UpdateGroupInput,
  UpdateProfileInput,
} from "@/lib/schemas";
import type { ChatMessage, GoalStep } from "@/types/types";

/** Calls our own API. Rejects with a message that is fit to show the user. */
async function request<Result = void>(method: string, path: string, body?: unknown): Promise<Result> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      cache: "no-store",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("You appear to be offline. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? "Something went wrong. Try again.");
  return data as Result;
}

export const createGoal = (data: CreateGoalInput) => request<{ id: string }>("POST", "/goals", data);
export const updateGoal = (id: string, data: UpdateGoalInput) => request("PATCH", `/goals/${id}`, data);
export const deleteGoal = (id: string) => request("DELETE", `/goals/${id}`);
export const restoreGoal = (id: string) => request("POST", `/goals/${id}/restore`);

export const addStep = (goalId: string, description: string) =>
  request<GoalStep>("POST", `/goals/${goalId}/steps`, { description });
export const updateStep = (goalId: string, stepId: string, data: { description?: string; isCompleted?: boolean }) =>
  request("PATCH", `/goals/${goalId}/steps/${stepId}`, data);
export const restoreStep = (goalId: string, stepId: string) =>
  request("POST", `/goals/${goalId}/steps/${stepId}/restore`);
export const deleteStep = (goalId: string, stepId: string) => request("DELETE", `/goals/${goalId}/steps/${stepId}`);

export const createGroup = (data: CreateGroupInput) => request<{ id: string }>("POST", "/groups", data);
export const updateGroup = (id: string, data: UpdateGroupInput) => request("PATCH", `/groups/${id}`, data);
export const deleteGroup = (id: string) => request("DELETE", `/groups/${id}`);
export const removeGroupMember = (groupId: string, userId: string) =>
  request("DELETE", `/groups/${groupId}/members/${userId}`);
export const inviteToGroup = (groupId: string, email: string) =>
  request<{ inviteLink: string; emailSent: boolean }>("POST", `/groups/${groupId}/invite`, { email });
export const respondToInvite = (token: string, action: "accept" | "decline") =>
  request<{ groupId: string | null }>("POST", "/invite", { token, action });

export const listMessages = (groupId: string) => request<ChatMessage[]>("GET", `/groups/${groupId}/chat`);
export const sendMessage = (groupId: string, message: string) =>
  request<{ id: string }>("POST", `/groups/${groupId}/chat`, { message });

export const createCategory = (data: CreateCategoryInput) => request<{ id: string }>("POST", "/categories", data);
export const updateCategory = (id: string, data: UpdateCategoryInput) => request("PATCH", `/categories/${id}`, data);
export const deleteCategory = (id: string) => request("DELETE", `/categories/${id}`);
export const restoreCategory = (id: string) => request("POST", `/categories/${id}/restore`);

export const updateProfile = (data: UpdateProfileInput) => request("PATCH", "/me", data);
export const createSession = (idToken: string) => request("POST", "/auth/session", { idToken });
export const signOut = () => request("DELETE", "/auth/session");

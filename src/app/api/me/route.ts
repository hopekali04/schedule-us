import { updateProfileSchema } from "@/lib/schemas";
import { authedRoute } from "@/lib/server/route";
import { getCurrentUser, updateProfile } from "@/lib/server/users";

export const GET = authedRoute(({ userId }) => getCurrentUser(userId));

export const PATCH = authedRoute(async ({ userId, body }) => updateProfile(userId, await body(updateProfileSchema)));

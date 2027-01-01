import { createCategorySchema } from "@/lib/schemas";
import { createCategory, listCategories } from "@/lib/server/categories";
import { authedRoute } from "@/lib/server/route";

export const GET = authedRoute(({ userId }) => listCategories(userId));

export const POST = authedRoute(
  async ({ userId, body }) => createCategory(userId, await body(createCategorySchema)),
  201,
);

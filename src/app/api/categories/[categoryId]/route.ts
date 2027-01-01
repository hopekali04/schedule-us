import { updateCategorySchema } from "@/lib/schemas";
import { deleteCategory, updateCategory } from "@/lib/server/categories";
import { authedRoute } from "@/lib/server/route";

type Params = { categoryId: string };

export const PATCH = authedRoute<Params>(async ({ userId, params, body }) =>
  updateCategory(userId, params.categoryId, await body(updateCategorySchema)),
);

export const DELETE = authedRoute<Params>(({ userId, params }) => deleteCategory(userId, params.categoryId));

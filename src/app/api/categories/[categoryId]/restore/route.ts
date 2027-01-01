import { restoreCategory } from "@/lib/server/categories";
import { authedRoute } from "@/lib/server/route";

export const POST = authedRoute<{ categoryId: string }>(({ userId, params }) =>
  restoreCategory(userId, params.categoryId),
);

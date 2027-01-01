import { getCategory } from "@/lib/server/categories";
import { orNotFound } from "@/lib/server/page";
import { requirePageUser } from "@/lib/server/session";
import { EditCategoryClient } from "./EditCategoryClient";

export default async function EditCategoryPage({ params }: { params: Promise<{ categoryId: string }> }) {
  const userId = await requirePageUser();
  return <EditCategoryClient category={await orNotFound(getCategory(userId, (await params).categoryId))} />;
}

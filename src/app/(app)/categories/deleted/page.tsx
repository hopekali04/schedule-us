import { listDeletedCategories } from "@/lib/server/categories";
import { requirePageUser } from "@/lib/server/session";
import { DeletedCategoriesClient } from "./DeletedCategoriesClient";

export default async function DeletedCategoriesPage() {
  return <DeletedCategoriesClient deletedCategories={await listDeletedCategories(await requirePageUser())} />;
}

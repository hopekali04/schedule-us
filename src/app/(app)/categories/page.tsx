import { listCategories } from "@/lib/server/categories";
import { requirePageUser } from "@/lib/server/session";
import { CategoriesClient } from "./CategoriesClient";

export default async function CategoriesPage() {
  const categories = await listCategories(await requirePageUser());
  return (
    <div className="p-4 sm:p-6 lg:p-8 w-full">
      <h1 className="text-3xl font-bold mb-6">Categories</h1>
      <CategoriesClient categories={categories} />
    </div>
  );
}

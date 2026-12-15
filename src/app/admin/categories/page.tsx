import {
  CreateCategoryForm,
  DeleteCategoryButton,
} from "@/components/admin/AdminControls";
import { prisma } from "@/lib/prisma";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { _count: { select: { listings: true } } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          Categories & Taxonomy
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Organize listings across SaaS tools, businesses, and local services.
        </p>
      </div>

      <CreateCategoryForm />

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--panel)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--card)] uppercase text-[var(--muted-foreground)]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Type Scope</th>
              <th className="px-4 py-3">Listings</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-4 py-3 text-sm font-semibold text-[var(--foreground)]">
                  {cat.name}
                </td>
                <td className="px-4 py-3 font-mono text-[var(--muted-foreground)]">{cat.slug}</td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">{cat.type || "All"}</td>
                <td className="px-4 py-3 font-mono text-[var(--foreground)]">
                  {cat._count.listings}
                </td>
                <td className="px-4 py-3">
                  <DeleteCategoryButton categoryId={cat.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

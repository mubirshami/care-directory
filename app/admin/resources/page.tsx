import { ConfirmButton } from "@/components/admin/confirm-button";
import { Pagination } from "@/components/directory/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import { first, type RawParams } from "@/lib/directory/params";
import type { Prisma } from "@/lib/generated/prisma/client";

import { deleteResource, setResourceActive } from "./actions";

const PAGE_SIZE = 10;

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  await requireAdmin();
  const raw = await searchParams;

  const q = (first(raw.q) ?? "").trim().slice(0, 100);
  const category = (first(raw.category) ?? "").trim().slice(0, 60);
  const requestedPage = Math.max(1, Math.floor(Number(first(raw.page)) || 1));

  const filters: Prisma.ResourceWhereInput[] = [];
  if (q) {
    filters.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { street: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (category) filters.push({ categories: { some: { name: category } } });
  const where: Prisma.ResourceWhereInput = { AND: filters };

  const [total, categories] = await Promise.all([
    db.resource.count({ where }),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const rows = await db.resource.findMany({
    where,
    orderBy: { name: "asc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { categories: { orderBy: { name: "asc" } } },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Resources</h1>

      <form method="get" className="flex flex-col gap-3 sm:flex-row">
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search"
          aria-label="Search"
          className="sm:max-w-xs"
        />
        <select
          name="category"
          defaultValue={category}
          aria-label="Category"
          className="border-input bg-background h-9 rounded-md border px-3 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        <Button type="submit">Filter</Button>
      </form>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">Categories</th>
              <th className="p-3 font-medium">City</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="text-muted-foreground p-6 text-center"
                >
                  No resources found.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-t">
                  <td className="p-3 font-medium">{row.name}</td>
                  <td className="p-3">
                    {row.categories.map((c) => c.name).join(", ")}
                  </td>
                  <td className="p-3">{row.city}</td>
                  <td className="p-3">
                    <Badge variant={row.isActive ? "default" : "secondary"}>
                      {row.isActive ? "active" : "inactive"}
                    </Badge>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <form action={setResourceActive}>
                        <input type="hidden" name="id" value={row.id} />
                        <input
                          type="hidden"
                          name="active"
                          value={String(!row.isActive)}
                        />
                        <Button type="submit" size="sm" variant="outline">
                          {row.isActive ? "Deactivate" : "Activate"}
                        </Button>
                      </form>
                      <form action={deleteResource}>
                        <input type="hidden" name="id" value={row.id} />
                        <ConfirmButton
                          type="submit"
                          size="sm"
                          variant="destructive"
                          message={`Delete "${row.name}"? This cannot be undone.`}
                        >
                          Delete
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        basePath="/admin/resources"
        params={{ q: q || undefined, category: category || undefined }}
      />
    </div>
  );
}

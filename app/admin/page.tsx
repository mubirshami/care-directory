import { CategoryChart } from "@/components/admin/category-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/lib/db";

export default async function DashboardPage() {
  await requireAdmin();

  const [resources, pending, admins, categories] = await Promise.all([
    db.resource.count({ where: { isActive: true } }),
    db.surveyResponse.count({ where: { status: "PENDING" } }),
    db.adminUser.count(),
    db.category.findMany({
      select: { name: true, _count: { select: { resources: true } } },
      orderBy: { name: "asc" },
    }),
  ]);

  const stats = [
    { label: "Active resources", value: resources },
    { label: "Pending responses", value: pending },
    { label: "Admins", value: admins },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <CardTitle className="text-muted-foreground text-sm font-medium">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-semibold">
              {stat.value}
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resources per category</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryChart
            data={categories.map((c) => ({
              name: c.name,
              count: c._count.resources,
            }))}
          />
        </CardContent>
      </Card>
    </div>
  );
}

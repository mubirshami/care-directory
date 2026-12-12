import Link from "next/link";

import { Pagination } from "@/components/directory/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import { first, type RawParams } from "@/lib/directory/params";
import type { Prisma } from "@/lib/generated/prisma/client";

const PAGE_SIZE = 10;
const STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function ResponsesPage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  await requireAdmin();
  const raw = await searchParams;

  const q = (first(raw.q) ?? "").trim().slice(0, 100);
  const status = STATUSES.find((item) => item === first(raw.status));
  const requestedPage = Math.max(1, Math.floor(Number(first(raw.page)) || 1));

  const where: Prisma.SurveyResponseWhereInput = {
    ...(status ? { status } : {}),
    ...(q ? { submitterLabel: { contains: q, mode: "insensitive" } } : {}),
  };

  const total = await db.surveyResponse.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const rows = await db.surveyResponse.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Responses</h1>

      <form method="get" className="flex flex-col gap-3 sm:flex-row">
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search by name"
          aria-label="Search"
          className="sm:max-w-xs"
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          aria-label="Status"
          className="border-input bg-background h-9 rounded-md border px-3 text-sm"
        >
          <option value="">All statuses</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>
              {item.charAt(0) + item.slice(1).toLowerCase()}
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
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium">Submitted</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="text-muted-foreground p-6 text-center"
                >
                  No responses found.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="border-t">
                  <td className="p-3">{row.submitterLabel || "Untitled"}</td>
                  <td className="p-3">
                    <Badge
                      variant={
                        row.status === "PENDING"
                          ? "secondary"
                          : row.status === "APPROVED"
                            ? "default"
                            : "destructive"
                      }
                    >
                      {row.status.toLowerCase()}
                    </Badge>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {dateFormat.format(row.createdAt)}
                  </td>
                  <td className="p-3 text-right">
                    <Link
                      href={`/admin/responses/${row.id}`}
                      className="underline"
                    >
                      View
                    </Link>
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
        basePath="/admin/responses"
        params={{ q: q || undefined, status }}
      />
    </div>
  );
}

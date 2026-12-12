import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";

import { distanceKm } from "./geo";
import type { DirectoryParams } from "./params";

export const PAGE_SIZE = 10;

function dailyKey(id: string, day: string): number {
  const text = `${day}:${id}`;
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

type Row = { id: string; name: string };

const byName = (a: Row, b: Row): number =>
  a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
  a.id.localeCompare(b.id);

export async function getDirectoryPage(params: DirectoryParams) {
  const filters: Prisma.ResourceWhereInput[] = [{ isActive: true }];

  if (params.q) {
    const contains = { contains: params.q, mode: "insensitive" } as const;
    filters.push({
      OR: [
        { name: contains },
        { street: contains },
        { city: contains },
        { state: contains },
        { zip: contains },
        { categories: { some: { name: contains } } },
      ],
    });
  }
  if (params.category)
    filters.push({ categories: { some: { name: params.category } } });

  const where: Prisma.ResourceWhereInput = { AND: filters };

  const rows = await db.resource.findMany({
    where,
    select: { id: true, name: true, latitude: true, longitude: true },
  });

  const distances = new Map<string, number>();
  if (params.lat !== null && params.lng !== null) {
    for (const row of rows) {
      if (row.latitude !== null && row.longitude !== null) {
        distances.set(
          row.id,
          distanceKm(params.lat, params.lng, row.latitude, row.longitude),
        );
      }
    }
  }

  const day = new Date().toISOString().slice(0, 10);
  const sorted = [...rows];
  switch (params.sort) {
    case "az":
      sorted.sort(byName);
      break;
    case "za":
      sorted.sort((a, b) => byName(b, a));
      break;
    case "nearest":
    case "farthest": {
      const direction = params.sort === "nearest" ? 1 : -1;
      sorted.sort((a, b) => {
        const distA = distances.get(a.id);
        const distB = distances.get(b.id);
        if (distA === undefined && distB === undefined) return byName(a, b);
        if (distA === undefined) return 1;
        if (distB === undefined) return -1;
        return (distA - distB) * direction || byName(a, b);
      });
      break;
    }
    default:
      sorted.sort(
        (a, b) =>
          dailyKey(a.id, day) - dailyKey(b.id, day) || a.id.localeCompare(b.id),
      );
  }

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(params.page, totalPages);
  const ids = sorted
    .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    .map((row) => row.id);

  const full = await db.resource.findMany({
    where: { id: { in: ids } },
    include: {
      categories: { orderBy: { name: "asc" } },
      sourceResponse: { include: { surveyVersion: true } },
    },
  });
  const byId = new Map(full.map((item) => [item.id, item]));

  const items = ids.flatMap((id) => {
    const item = byId.get(id);
    return item ? [{ ...item, distanceKm: distances.get(id) ?? null }] : [];
  });

  return { items, total, totalPages, page };
}

export type DirectoryItem = Awaited<
  ReturnType<typeof getDirectoryPage>
>["items"][number];

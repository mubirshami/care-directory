import { cookies } from "next/headers";

import { LocationButton } from "@/components/directory/location-button";
import { Pagination } from "@/components/directory/pagination";
import { ResourceItem } from "@/components/directory/resource-item";
import { ViewToggle } from "@/components/directory/view-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import {
  buildHref,
  first,
  parseParams,
  type RawParams,
} from "@/lib/directory/params";
import { getDirectoryPage } from "@/lib/directory/query";

const nativeControl =
  "border-input bg-background h-9 rounded-md border px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const raw = await searchParams;
  const params = parseParams(raw);

  const requestedView = first(raw.view);
  const savedView = (await cookies()).get("view")?.value;
  const view: "cards" | "list" =
    requestedView === "list" || requestedView === "cards"
      ? requestedView
      : savedView === "list"
        ? "list"
        : "cards";

  const [result, categories] = await Promise.all([
    getDirectoryPage(params),
    db.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const query: Record<string, string> = {};
  if (params.q) query.q = params.q;
  if (params.category) query.category = params.category;
  if (params.sort !== "daily") query.sort = params.sort;
  if (params.lat !== null && params.lng !== null) {
    query.lat = String(params.lat);
    query.lng = String(params.lng);
  }

  const hasLocation = params.lat !== null && params.lng !== null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Find care near you</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Approved medical practices and providers.
        </p>
      </div>

      <form
        method="get"
        action="/"
        className="flex flex-col gap-3 md:flex-row md:flex-wrap"
      >
        <input type="hidden" name="view" value={view} />
        {hasLocation ? (
          <>
            <input type="hidden" name="lat" value={String(params.lat)} />
            <input type="hidden" name="lng" value={String(params.lng)} />
          </>
        ) : null}
        <Input
          name="q"
          type="search"
          defaultValue={params.q}
          placeholder="Search by name, category or address"
          aria-label="Search"
          className="md:max-w-xs"
        />
        <select
          name="category"
          defaultValue={params.category}
          aria-label="Category"
          className={nativeControl}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
        <select
          name="sort"
          defaultValue={params.sort}
          aria-label="Sort"
          className={nativeControl}
        >
          <option value="daily">Daily mix</option>
          <option value="az">A to Z</option>
          <option value="za">Z to A</option>
          {hasLocation ? (
            <>
              <option value="nearest">Nearest</option>
              <option value="farthest">Farthest</option>
            </>
          ) : null}
        </select>
        <Button type="submit">Search</Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <LocationButton query={{ ...query, view }} />
        <ViewToggle
          view={view}
          cardsHref={buildHref("/", { ...query, view: "cards" })}
          listHref={buildHref("/", { ...query, view: "list" })}
        />
      </div>

      <p className="text-muted-foreground text-sm" aria-live="polite">
        {result.total} {result.total === 1 ? "resource" : "resources"}
      </p>

      {result.items.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">No resources found</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Try a different search or category.
          </p>
        </div>
      ) : (
        <ul
          className={
            view === "cards" ? "grid gap-4 sm:grid-cols-2" : "space-y-3"
          }
        >
          {result.items.map((item) => (
            <li key={item.id}>
              <ResourceItem item={item} view={view} />
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        basePath="/"
        params={{ ...query, view }}
      />
    </div>
  );
}

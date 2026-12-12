export type RawParams = Record<string, string | string[] | undefined>;
export type SortMode = "daily" | "az" | "za" | "nearest" | "farthest";

export type DirectoryParams = {
  q: string;
  sort: SortMode;
  category: string;
  page: number;
  lat: number | null;
  lng: number | null;
};

const SORTS: readonly SortMode[] = ["daily", "az", "za", "nearest", "farthest"];

export function first(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function toNumber(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseParams(raw: RawParams): DirectoryParams {
  const lat = toNumber(first(raw.lat));
  const lng = toNumber(first(raw.lng));
  const hasCoords =
    lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

  const requested = SORTS.find((sort) => sort === first(raw.sort)) ?? "daily";
  const needsCoords = requested === "nearest" || requested === "farthest";

  return {
    q: (first(raw.q) ?? "").trim().slice(0, 100),
    sort: needsCoords && !hasCoords ? "daily" : requested,
    category: (first(raw.category) ?? "").trim().slice(0, 60),
    page: Math.max(1, Math.floor(toNumber(first(raw.page)) ?? 1)),
    lat: hasCoords ? lat : null,
    lng: hasCoords ? lng : null,
  };
}

export function buildHref(
  path: string,
  params: Record<string, string | undefined>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

import type {
  CatalogSort,
  ExhibitStatus,
  Season,
  TitleFormat,
} from "@/lib/api-types";

export const CATALOG_PAGE_SIZE = 24;

export type CatalogStatusFilter = "ready" | "in_progress";

export const CATALOG_SORT_LABELS: Record<CatalogSort, string> = {
  shelf: "порядок полки",
  rating: "по рейтингу",
  title: "по алфавиту",
  year: "по году",
};

export const CATALOG_SEASON_LABELS: Record<Season, string> = {
  WINTER: "зима",
  SPRING: "весна",
  SUMMER: "лето",
  FALL: "осень",
};

export const CATALOG_STATUS_LABELS: Record<CatalogStatusFilter, string> = {
  ready: "Собран",
  in_progress: "В работе",
};

export type CatalogQueryState = {
  search: string;
  genres: string[];
  tags: string[];
  status: CatalogStatusFilter | null;
  season: Season | null;
  year: number | null;
  format: TitleFormat | null;
  sort: CatalogSort;
  page: number;
};

type SearchParamValue = string | string[] | undefined;

const SEASONS: readonly Season[] = ["WINTER", "SPRING", "SUMMER", "FALL"];
const FORMATS: readonly TitleFormat[] = ["TV_SERIES", "MOVIE", "MANGA"];
const SORTS: readonly CatalogSort[] = ["shelf", "rating", "title", "year"];

const STATUS_TO_API: Record<CatalogStatusFilter, ExhibitStatus> = {
  ready: "READY",
  in_progress: "IN_PROGRESS",
};

function firstParam(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function listParam(value: SearchParamValue): string[] {
  if (value === undefined) return [];

  const raw = Array.isArray(value) ? value : [value];
  const items = raw
    .flatMap((item) => item.split(","))
    .map((item) => item.trim())
    .filter(Boolean);

  return [...new Set(items)];
}

export function parseCatalogQuery(
  params: Record<string, SearchParamValue>,
): CatalogQueryState {
  const search = firstParam(params.search)?.trim() ?? "";
  const genres = listParam(params.genre);
  const tags = listParam(params.tag);
  const rawStatus = firstParam(params.status);
  const status: CatalogStatusFilter | null =
    rawStatus === "ready" || rawStatus === "in_progress" ? rawStatus : null;
  const rawSeason = firstParam(params.season)?.toUpperCase();
  const season = SEASONS.find((item) => item === rawSeason) ?? null;
  const rawFormat = firstParam(params.format)?.toUpperCase();
  const format = FORMATS.find((item) => item === rawFormat) ?? null;
  const rawSort = firstParam(params.sort)?.toLowerCase();
  const sort = SORTS.find((item) => item === rawSort) ?? "shelf";
  const rawYear = Number.parseInt(firstParam(params.year) ?? "", 10);
  const year =
    Number.isFinite(rawYear) && rawYear >= 1900 && rawYear <= 2100
      ? rawYear
      : null;
  const parsedPage = Number.parseInt(firstParam(params.page) ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  return { search, genres, tags, status, season, year, format, sort, page };
}

export function toCatalogApiQuery(query: CatalogQueryState) {
  return {
    search: query.search || undefined,
    genres: query.genres.length > 0 ? query.genres : undefined,
    tags: query.tags.length > 0 ? query.tags : undefined,
    exhibitStatus: query.status ? STATUS_TO_API[query.status] : undefined,
    season: query.season ?? undefined,
    year: query.year ?? undefined,
    format: query.format ?? undefined,
    sort: query.sort,
    page: query.page,
    pageSize: CATALOG_PAGE_SIZE,
  };
}

export function hasCatalogFilters(query: CatalogQueryState): boolean {
  return Boolean(
    query.search ||
      query.genres.length > 0 ||
      query.tags.length > 0 ||
      query.status ||
      query.season ||
      query.year ||
      query.format ||
      query.sort !== "shelf",
  );
}

export function buildCatalogHref(
  query: CatalogQueryState,
  overrides: Partial<CatalogQueryState> = {},
): string {
  const next = { ...query, ...overrides };
  const params = new URLSearchParams();

  if (next.search) params.set("search", next.search);
  for (const genre of next.genres) params.append("genre", genre);
  for (const tag of next.tags) params.append("tag", tag);
  if (next.status) params.set("status", next.status);
  if (next.season) params.set("season", next.season);
  if (next.year) params.set("year", String(next.year));
  if (next.format) params.set("format", next.format);
  if (next.sort !== "shelf") params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));

  const searchString = params.toString();
  return searchString ? `/catalog?${searchString}` : "/catalog";
}

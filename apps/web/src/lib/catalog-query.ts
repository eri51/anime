import type {
  AgeRating,
  AiringStatus,
  CatalogSort,
  ExhibitStatus,
  Season,
  SourceType,
  TitleFormat,
} from "@/lib/api-types";
import {
  parseCatalogDisplayMode,
  type CatalogDisplayMode,
} from "@/lib/display-mode";

export const CATALOG_PAGE_SIZE = 24;

export type CatalogStatusFilter = "ready" | "in_progress";

export const CATALOG_SORT_LABELS: Record<CatalogSort, string> = {
  rating: "по оценке читателей",
  popularity: "по популярности",
  title: "по алфавиту",
  year: "по году",
  episodes: "по числу серий",
  updated: "по обновлению",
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

export const CATALOG_AIRING_STATUS_LABELS: Record<AiringStatus, string> = {
  RELEASED: "вышло",
  ONGOING: "онгоинг",
  ANNOUNCED: "анонс",
};

export const CATALOG_SOURCE_LABELS: Record<SourceType, string> = {
  ORIGINAL: "оригинальный проект",
  MANGA: "манга",
  LIGHT_NOVEL: "ранобэ",
  VISUAL_NOVEL: "визуальная новелла",
  NOVEL: "роман",
};

export const CATALOG_AGE_RATING_LABELS: Record<AgeRating, string> = {
  G: "G",
  PG: "PG",
  PG13: "PG-13",
  R: "R",
  R18: "R-18",
};

export type CatalogQueryState = {
  search: string;
  genres: string[];
  tags: string[];
  studios: string[];
  status: CatalogStatusFilter | null;
  season: Season | null;
  year: number | null;
  format: TitleFormat | null;
  airingStatus: AiringStatus | null;
  source: SourceType | null;
  ageRating: AgeRating | null;
  sort: CatalogSort;
  page: number;
  view: CatalogDisplayMode;
};

type SearchParamValue = string | string[] | undefined;

const SEASONS: readonly Season[] = ["WINTER", "SPRING", "SUMMER", "FALL"];
const FORMATS: readonly TitleFormat[] = ["TV_SERIES", "MOVIE", "MANGA"];
const SORTS = Object.keys(CATALOG_SORT_LABELS) as CatalogSort[];
const AIRING_STATUSES = Object.keys(CATALOG_AIRING_STATUS_LABELS) as AiringStatus[];
const SOURCES = Object.keys(CATALOG_SOURCE_LABELS) as SourceType[];
const AGE_RATINGS = Object.keys(CATALOG_AGE_RATING_LABELS) as AgeRating[];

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
  const studios = listParam(params.studio);
  const rawStatus = firstParam(params.status);
  const status: CatalogStatusFilter | null =
    rawStatus === "ready" || rawStatus === "in_progress" ? rawStatus : null;
  const rawSeason = firstParam(params.season)?.toUpperCase();
  const season = SEASONS.find((item) => item === rawSeason) ?? null;
  const rawFormat = firstParam(params.format)?.toUpperCase();
  const format = FORMATS.find((item) => item === rawFormat) ?? null;
  const rawAiringStatus = firstParam(params.airingStatus)?.toUpperCase();
  const airingStatus =
    AIRING_STATUSES.find((item) => item === rawAiringStatus) ?? null;
  const rawSource = firstParam(params.source)?.toUpperCase();
  const source = SOURCES.find((item) => item === rawSource) ?? null;
  const rawAgeRating = firstParam(params.ageRating)?.toUpperCase();
  const ageRating = AGE_RATINGS.find((item) => item === rawAgeRating) ?? null;
  const rawSort = firstParam(params.sort)?.toLowerCase();
  const sort = SORTS.find((item) => item === rawSort) ?? "popularity";
  const view = parseCatalogDisplayMode(firstParam(params.view));
  const rawYear = Number.parseInt(firstParam(params.year) ?? "", 10);
  const year =
    Number.isFinite(rawYear) && rawYear >= 1900 && rawYear <= 2100
      ? rawYear
      : null;
  const parsedPage = Number.parseInt(firstParam(params.page) ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  return {
    search,
    genres,
    tags,
    studios,
    status,
    season,
    year,
    format,
    airingStatus,
    source,
    ageRating,
    sort,
    page,
    view,
  };
}

export function toCatalogApiQuery(query: CatalogQueryState) {
  return {
    search: query.search || undefined,
    genres: query.genres.length > 0 ? query.genres : undefined,
    tags: query.tags.length > 0 ? query.tags : undefined,
    studios: query.studios.length > 0 ? query.studios : undefined,
    exhibitStatus: query.status ? STATUS_TO_API[query.status] : undefined,
    season: query.season ?? undefined,
    year: query.year ?? undefined,
    format: query.format ?? undefined,
    airingStatus: query.airingStatus ?? undefined,
    source: query.source ?? undefined,
    ageRating: query.ageRating ?? undefined,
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
      query.studios.length > 0 ||
      query.status ||
      query.season ||
      query.year ||
      query.format ||
      query.airingStatus ||
      query.source ||
      query.ageRating ||
      query.sort !== "popularity",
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
  for (const studio of next.studios) params.append("studio", studio);
  if (next.status) params.set("status", next.status);
  if (next.airingStatus) params.set("airingStatus", next.airingStatus);
  if (next.source) params.set("source", next.source);
  if (next.ageRating) params.set("ageRating", next.ageRating);
  if (next.season) params.set("season", next.season);
  if (next.year) params.set("year", String(next.year));
  if (next.format) params.set("format", next.format);
  if (next.sort !== "popularity") params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));
  if (next.view !== "cards") params.set("view", next.view);

  const searchString = params.toString();
  return searchString ? `/catalog?${searchString}` : "/catalog";
}

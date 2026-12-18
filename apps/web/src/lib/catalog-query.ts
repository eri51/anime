import type { ExhibitStatus } from "@/lib/api-types";

export const CATALOG_PAGE_SIZE = 24;

export type CatalogStatusFilter = "ready" | "in_progress";

export type CatalogQueryState = {
  search: string;
  tag: string;
  status: CatalogStatusFilter | null;
  page: number;
};

type SearchParamValue = string | string[] | undefined;

const STATUS_TO_API: Record<CatalogStatusFilter, ExhibitStatus> = {
  ready: "READY",
  in_progress: "IN_PROGRESS",
};

function firstParam(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseCatalogQuery(
  params: Record<string, SearchParamValue>,
): CatalogQueryState {
  const search = firstParam(params.search)?.trim() ?? "";
  const tag = firstParam(params.tag)?.trim() ?? "";
  const rawStatus = firstParam(params.status);
  const status: CatalogStatusFilter | null =
    rawStatus === "ready" || rawStatus === "in_progress" ? rawStatus : null;
  const parsedPage = Number.parseInt(firstParam(params.page) ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  return { search, tag, status, page };
}

export function toCatalogApiQuery(query: CatalogQueryState) {
  return {
    search: query.search || undefined,
    tag: query.tag || undefined,
    exhibitStatus: query.status ? STATUS_TO_API[query.status] : undefined,
    page: query.page,
    pageSize: CATALOG_PAGE_SIZE,
  };
}

export function buildCatalogHref(
  query: CatalogQueryState,
  overrides: Partial<CatalogQueryState> = {},
): string {
  const next = { ...query, ...overrides };
  const params = new URLSearchParams();

  if (next.search) params.set("search", next.search);
  if (next.tag) params.set("tag", next.tag);
  if (next.status) params.set("status", next.status);
  if (next.page > 1) params.set("page", String(next.page));

  const searchString = params.toString();
  return searchString ? `/catalog?${searchString}` : "/catalog";
}

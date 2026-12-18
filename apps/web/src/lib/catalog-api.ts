import { createApiClient } from "@kadroteka/api-client";

import type {
  AgeRating,
  AiringStatus,
  CatalogFacets,
  CatalogSort,
  ExhibitStatus,
  MediaKind,
  Season,
  SourceType,
  TitleDetail,
  TitleFormat,
  TitleListResponse,
  TitleSummary,
} from "./api-types";

const API_BASE_URL = (process.env.API_URL ?? "http://localhost:4000").replace(
  /\/$/,
  "",
);

const defaultCache: RequestCache =
  process.env.NODE_ENV === "production" ? "force-cache" : "no-store";

const api = createApiClient(API_BASE_URL);

type FetchOptions = {
  cache?: RequestCache;
};

export type TitlesQuery = {
  kind?: MediaKind;
  search?: string;
  genres?: string[];
  tags?: string[];
  studios?: string[];
  airingStatus?: AiringStatus;
  source?: SourceType;
  ageRating?: AgeRating;
  exhibitStatus?: ExhibitStatus;
  onShelf?: boolean;
  season?: Season;
  year?: number;
  format?: TitleFormat;
  sort?: CatalogSort;
  page?: number;
  pageSize?: number;
};

function assertResponse(response: Response, description: string): void {
  if (!response.ok) {
    throw new Error(`${description}: HTTP ${response.status}`);
  }
}

function joinList(values: string[] | undefined): string | undefined {
  if (!values || values.length === 0) return undefined;
  return values.join(",");
}

export async function getTitles(
  query: TitlesQuery = {},
  options: FetchOptions = {},
): Promise<TitleListResponse> {
  const { data, response } = await api.GET("/api/v1/titles", {
    params: {
      query: {
        kind: query.kind,
        search: query.search,
        genre: joinList(query.genres),
        tag: joinList(query.tags),
        studio: joinList(query.studios),
        airingStatus: query.airingStatus,
        source: query.source,
        ageRating: query.ageRating,
        exhibitStatus: query.exhibitStatus,
        onShelf: query.onShelf,
        season: query.season,
        year: query.year,
        format: query.format,
        sort: query.sort,
        page: query.page,
        pageSize: query.pageSize,
      },
    },
    cache: options.cache ?? defaultCache,
  });

  assertResponse(response, "Не удалось загрузить список тайтлов");

  if (!data) {
    throw new Error("API вернул пустой ответ для списка тайтлов");
  }

  return data;
}

export async function getTitleBySlug(
  slug: string,
  options: FetchOptions = {},
): Promise<TitleDetail | null> {
  const { data, response } = await api.GET("/api/v1/titles/{slug}", {
    params: {
      path: { slug },
    },
    cache: options.cache ?? defaultCache,
  });

  if (response.status === 404) {
    return null;
  }

  assertResponse(response, `Не удалось загрузить тайтл «${slug}»`);

  if (!data) {
    throw new Error(`API вернул пустой ответ для тайтла «${slug}»`);
  }

  return data;
}

export async function getReadyExhibits(
  options: FetchOptions = {},
): Promise<TitleSummary[]> {
  const response = await getTitles(
    {
      exhibitStatus: "READY",
      pageSize: 100,
    },
    options,
  );

  return response.items;
}

type CatalogFacetsOptions = FetchOptions & {
  kind?: MediaKind;
};

export async function getCatalogFacets(
  options: CatalogFacetsOptions = {},
): Promise<CatalogFacets> {
  const { data, response } = await api.GET("/api/v1/catalog/facets", {
    params: {
      query: {
        kind: options.kind,
      },
    },
    cache: options.cache ?? defaultCache,
  });

  assertResponse(response, "Не удалось загрузить фасеты каталога");

  if (!data) {
    throw new Error("API вернул пустой ответ для фасетов каталога");
  }

  return data;
}

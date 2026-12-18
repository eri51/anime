import { createApiClient } from "@kadroteka/api-client";

import type {
  ExhibitStatus,
  TagFacet,
  TitleDetail,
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
  search?: string;
  tag?: string;
  exhibitStatus?: ExhibitStatus;
  onShelf?: boolean;
  page?: number;
  pageSize?: number;
};

function assertResponse(response: Response, description: string): void {
  if (!response.ok) {
    throw new Error(`${description}: HTTP ${response.status}`);
  }
}

export async function getTitles(
  query: TitlesQuery = {},
  options: FetchOptions = {},
): Promise<TitleListResponse> {
  const { data, response } = await api.GET("/api/v1/titles", {
    params: {
      query: {
        search: query.search,
        tag: query.tag,
        exhibitStatus: query.exhibitStatus,
        onShelf: query.onShelf,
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

export async function getTags(
  options: FetchOptions = {},
): Promise<TagFacet[]> {
  const { data, response } = await api.GET("/api/v1/tags", {
    cache: options.cache ?? defaultCache,
  });

  assertResponse(response, "Не удалось загрузить список тегов");

  if (!data) {
    throw new Error("API вернул пустой ответ для списка тегов");
  }

  return data;
}

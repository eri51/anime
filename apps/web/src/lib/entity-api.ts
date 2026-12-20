import { createApiClient } from "@kadroteka/api-client";

import type {
  AuthorDetail,
  CharacterDetail,
  FranchiseDetail,
} from "./api-types";

const API_BASE_URL = (process.env.API_URL ?? "http://localhost:4000").replace(
  /\/$/,
  "",
);

const api = createApiClient(API_BASE_URL);

async function loadDetail<T>(
  request: Promise<{ data?: T; response: Response }>,
  description: string,
): Promise<T | null> {
  const { data, response } = await request;

  if (response.status === 404) {
    return null;
  }

  if (!response.ok || !data) {
    throw new Error(`${description}: HTTP ${response.status}`);
  }

  return data;
}

export function getAuthorBySlug(slug: string): Promise<AuthorDetail | null> {
  return loadDetail(
    api.GET("/api/v1/authors/{slug}", {
      params: { path: { slug } },
      cache: "no-store",
    }),
    `Не удалось загрузить автора «${slug}»`,
  );
}

export function getCharacterBySlug(
  slug: string,
): Promise<CharacterDetail | null> {
  return loadDetail(
    api.GET("/api/v1/characters/{slug}", {
      params: { path: { slug } },
      cache: "no-store",
    }),
    `Не удалось загрузить персонажа «${slug}»`,
  );
}

export function getFranchiseBySlug(
  slug: string,
): Promise<FranchiseDetail | null> {
  return loadDetail(
    api.GET("/api/v1/franchises/{slug}", {
      params: { path: { slug } },
      cache: "no-store",
    }),
    `Не удалось загрузить франшизу «${slug}»`,
  );
}

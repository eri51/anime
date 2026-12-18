"use client";

import type {
  LibraryEntry,
  LibraryStatus,
  Rating,
  TitleRatingsSummary,
  UpsertLibraryInput,
  UpsertRatingInput,
  UserAction,
} from "@/lib/api-types";
import { getBrowserApiClient } from "@/lib/browser-api";
import { ApiRequestError, readApiErrorMessage } from "@/lib/api-error";

export type TitlePersonalState = {
  entry: LibraryEntry | null;
  rating: Rating | null;
};

function assertOk(
  response: Response,
  error: unknown,
  fallback: string,
): void {
  if (!response.ok) {
    throw new ApiRequestError(
      readApiErrorMessage(error) ??
        (response.status === 401 ? "Требуется авторизация" : fallback),
      response.status,
    );
  }
}

export async function fetchPersonalTitleState(
  titleId: string,
): Promise<TitlePersonalState> {
  const api = getBrowserApiClient();
  const [entryResult, ratingResult] = await Promise.all([
    api.GET("/api/v1/me/library/{titleId}", {
      params: { path: { titleId } },
      cache: "no-store",
    }),
    api.GET("/api/v1/me/ratings/{titleId}", {
      params: { path: { titleId } },
      cache: "no-store",
    }),
  ]);

  assertOk(
    entryResult.response,
    entryResult.error,
    "Не удалось загрузить коллекцию",
  );
  assertOk(
    ratingResult.response,
    ratingResult.error,
    "Не удалось загрузить личную оценку",
  );

  return {
    entry: entryResult.data?.entry ?? null,
    rating: ratingResult.data?.rating ?? null,
  };
}

export async function fetchMyLibrary(
  status?: LibraryStatus,
): Promise<LibraryEntry[]> {
  const { data, error, response } = await getBrowserApiClient().GET(
    "/api/v1/me/library",
    {
      params: { query: { status } },
      cache: "no-store",
    },
  );

  assertOk(response, error, "Не удалось загрузить коллекцию");
  return data?.items ?? [];
}

export async function fetchMyHistory(): Promise<UserAction[]> {
  const { data, error, response } = await getBrowserApiClient().GET(
    "/api/v1/me/history",
    {
      cache: "no-store",
    },
  );

  assertOk(response, error, "Не удалось загрузить историю действий");
  return data?.items ?? [];
}

export async function saveLibraryEntry(
  titleId: string,
  input: UpsertLibraryInput,
): Promise<LibraryEntry> {
  const { data, error, response } = await getBrowserApiClient().PUT(
    "/api/v1/me/library/{titleId}",
    {
      params: { path: { titleId } },
      body: input,
    },
  );

  assertOk(response, error, "Не удалось сохранить запись коллекции");

  if (!data) {
    throw new ApiRequestError(
      "API вернул пустой ответ при сохранении коллекции",
      response.status,
    );
  }

  return data;
}

export async function removeLibraryEntry(titleId: string): Promise<void> {
  const { error, response } = await getBrowserApiClient().DELETE(
    "/api/v1/me/library/{titleId}",
    {
      params: { path: { titleId } },
    },
  );

  assertOk(response, error, "Не удалось убрать тайтл из коллекции");
}

export async function saveTitleRating(
  titleId: string,
  input: UpsertRatingInput,
): Promise<Rating> {
  const { data, error, response } = await getBrowserApiClient().PUT(
    "/api/v1/me/ratings/{titleId}",
    {
      params: { path: { titleId } },
      body: input,
    },
  );

  assertOk(response, error, "Не удалось сохранить оценку");

  if (!data) {
    throw new ApiRequestError(
      "API вернул пустой ответ при сохранении оценки",
      response.status,
    );
  }

  return data;
}

export async function removeTitleRating(titleId: string): Promise<void> {
  const { error, response } = await getBrowserApiClient().DELETE(
    "/api/v1/me/ratings/{titleId}",
    {
      params: { path: { titleId } },
    },
  );

  assertOk(response, error, "Не удалось удалить оценку");
}

export async function fetchTitleRatings(
  slug: string,
): Promise<TitleRatingsSummary> {
  const { data, error, response } = await getBrowserApiClient().GET(
    "/api/v1/titles/{slug}/ratings",
    {
      params: { path: { slug } },
      cache: "no-store",
    },
  );

  assertOk(response, error, "Не удалось загрузить оценки сообщества");

  if (!data) {
    throw new ApiRequestError(
      "API вернул пустой ответ для оценок сообщества",
      response.status,
    );
  }

  return data;
}

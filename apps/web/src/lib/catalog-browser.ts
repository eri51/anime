"use client";

import type { TitleSummary } from "@/lib/api-types";
import { ApiRequestError, readApiErrorMessage } from "@/lib/api-error";
import { getBrowserApiClient } from "@/lib/browser-api";

/** Кураторская полка: тот же порядок, что задаёт сид и сортировка shelf. */
export async function fetchShelfTitles(): Promise<TitleSummary[]> {
  const { data, error, response } = await getBrowserApiClient().GET(
    "/api/v1/titles",
    {
      params: {
        query: {
          kind: "ANIME",
          onShelf: true,
          sort: "shelf",
          pageSize: 100,
        },
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new ApiRequestError(
      readApiErrorMessage(error) ?? "Не удалось загрузить личную витрину",
      response.status,
    );
  }

  return data?.items ?? [];
}

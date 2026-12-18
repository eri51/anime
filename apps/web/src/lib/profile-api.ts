import { createApiClient } from "@kadroteka/api-client";

import type { PublicProfile } from "./api-types";

const API_BASE_URL = (process.env.API_URL ?? "http://localhost:4000").replace(
  /\/$/,
  "",
);

const api = createApiClient(API_BASE_URL);

export async function getPublicProfile(
  username: string,
): Promise<PublicProfile | null> {
  const { data, response } = await api.GET("/api/v1/profiles/{username}", {
    params: { path: { username } },
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok || !data) {
    throw new Error(`Не удалось загрузить профиль: HTTP ${response.status}`);
  }

  return data;
}

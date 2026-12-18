import { createApiClient } from "@kadroteka/api-client";

import type { PublicProfile, PublicProfileCollection } from "./api-types";

const API_BASE_URL = (process.env.API_URL ?? "http://localhost:4000").replace(
  /\/$/,
  "",
);

const api = createApiClient(API_BASE_URL);

async function requestProfile<T>(
  request: Promise<{ data?: T; response: Response }>,
  label: string,
): Promise<T | null> {
  const { data, response } = await request;

  if (response.status === 404) {
    return null;
  }

  if (!response.ok || !data) {
    throw new Error(`Не удалось загрузить ${label}: HTTP ${response.status}`);
  }

  return data;
}

export function getPublicProfile(
  username: string,
): Promise<PublicProfile | null> {
  return requestProfile(
    api.GET("/api/v1/profiles/{username}", {
      params: { path: { username } },
      cache: "no-store",
    }),
    "профиль",
  );
}

export function getPublicCollection(
  username: string,
): Promise<PublicProfileCollection | null> {
  return requestProfile(
    api.GET("/api/v1/profiles/{username}/collection", {
      params: { path: { username } },
      cache: "no-store",
    }),
    "коллекцию",
  );
}

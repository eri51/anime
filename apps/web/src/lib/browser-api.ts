"use client";

import { createApiClient } from "@kadroteka/api-client";

type BrowserApiClient = ReturnType<typeof createApiClient>;

let client: BrowserApiClient | null = null;

export function getBrowserApiClient(): BrowserApiClient {
  if (!client) {
    client = createApiClient(window.location.origin);
  }

  return client;
}

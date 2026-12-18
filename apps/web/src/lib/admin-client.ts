"use client";

import type {
  AdminRelationType,
  AdminTitle,
  AdminTitleListResponse,
  CreateAdminTitleInput,
  MediaKind,
  PublishStatus,
  StoredImage,
  UpdateAdminTitleInput,
} from "@/lib/api-types";
import { ApiRequestError, readApiErrorMessage } from "@/lib/api-error";
import { getBrowserApiClient } from "@/lib/browser-api";

export type AdminTitlesQuery = {
  search?: string;
  publishStatus?: PublishStatus;
  kind?: MediaKind;
  page?: number;
  pageSize?: number;
};

function assertOk(response: Response, error: unknown, fallback: string): void {
  if (!response.ok) {
    throw new ApiRequestError(
      readApiErrorMessage(error) ??
        (response.status === 401
          ? "Требуется авторизация"
          : response.status === 403
            ? "Недостаточно прав"
            : fallback),
      response.status,
    );
  }
}

export async function fetchAdminTitles(
  query: AdminTitlesQuery = {},
): Promise<AdminTitleListResponse> {
  const { data, error, response } = await getBrowserApiClient().GET(
    "/api/v1/admin/titles",
    {
      params: { query },
      cache: "no-store",
    },
  );

  assertOk(response, error, "Не удалось загрузить тайтлы");

  if (!data) {
    throw new ApiRequestError(
      "API вернул пустой ответ списка тайтлов",
      response.status,
    );
  }

  return data;
}

export async function fetchAdminTitle(id: string): Promise<AdminTitle> {
  const { data, error, response } = await getBrowserApiClient().GET(
    "/api/v1/admin/titles/{id}",
    {
      params: { path: { id } },
      cache: "no-store",
    },
  );

  assertOk(response, error, "Не удалось загрузить тайтл");

  if (!data) {
    throw new ApiRequestError(
      "API вернул пустой ответ тайтла",
      response.status,
    );
  }

  return data;
}

export async function createAdminTitle(
  input: CreateAdminTitleInput,
): Promise<AdminTitle> {
  const { data, error, response } = await getBrowserApiClient().POST(
    "/api/v1/admin/titles",
    { body: input },
  );

  assertOk(response, error, "Не удалось создать тайтл");

  if (!data) {
    throw new ApiRequestError(
      "API вернул пустой ответ при создании тайтла",
      response.status,
    );
  }

  return data;
}

export async function updateAdminTitle(
  id: string,
  input: UpdateAdminTitleInput,
): Promise<AdminTitle> {
  const { data, error, response } = await getBrowserApiClient().PATCH(
    "/api/v1/admin/titles/{id}",
    {
      params: { path: { id } },
      body: input,
    },
  );

  assertOk(response, error, "Не удалось сохранить тайтл");

  if (!data) {
    throw new ApiRequestError(
      "API вернул пустой ответ при сохранении тайтла",
      response.status,
    );
  }

  return data;
}

export async function deleteAdminTitle(id: string): Promise<void> {
  const { error, response } = await getBrowserApiClient().DELETE(
    "/api/v1/admin/titles/{id}",
    {
      params: { path: { id } },
    },
  );

  assertOk(response, error, "Не удалось удалить тайтл");
}

export type AdminImageFolder = "covers" | "characters" | "media";

export async function uploadAdminImage(
  file: File,
  folder: AdminImageFolder,
): Promise<StoredImage> {
  const formData = new FormData();
  formData.append("file", file);

  const { data, error, response } = await getBrowserApiClient().POST(
    "/api/v1/admin/storage/images",
    {
      params: { query: { folder } },
      body: formData as unknown as { file: string },
    },
  );

  assertOk(response, error, "Не удалось загрузить изображение");

  if (!data) {
    throw new ApiRequestError(
      "API вернул пустой ответ при загрузке изображения",
      response.status,
    );
  }

  return data;
}

export async function fetchAdminRelationSuggestions(
  type: AdminRelationType,
  search = "",
  limit = 12,
): Promise<string[]> {
  const { data, error, response } = await getBrowserApiClient().GET(
    "/api/v1/admin/relations",
    {
      params: { query: { type, search: search || undefined, limit } },
      cache: "no-store",
    },
  );

  assertOk(response, error, "Не удалось загрузить подсказки связей");

  if (!data) {
    throw new ApiRequestError(
      "API вернул пустой ответ подсказок связей",
      response.status,
    );
  }

  return data.items;
}

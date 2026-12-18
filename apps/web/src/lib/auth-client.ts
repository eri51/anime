"use client";

import { createApiClient } from "@kadroteka/api-client";

import type { AuthUser, LoginInput, RegisterInput } from "@/lib/api-types";

const SESSION_HINT_COOKIE = "kadroteka_session_hint";

type ApiClient = ReturnType<typeof createApiClient>;

let client: ApiClient | null = null;

function getClient(): ApiClient {
  if (!client) {
    client = createApiClient(window.location.origin);
  }

  return client;
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; message: string };

function messageFromError(
  error: unknown,
  status: number,
  fallback: string,
): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    const value = (error as { message?: unknown }).message;

    if (Array.isArray(value)) {
      const text = value
        .filter((item): item is string => typeof item === "string")
        .join(" ");
      if (text) return text;
    }

    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  switch (status) {
    case 400:
      return "Проверьте поля формы";
    case 401:
      return "Неверный email или пароль";
    case 409:
      return "Пользователь с таким email уже существует";
    case 429:
      return "Слишком много попыток. Попробуйте позже.";
    default:
      return fallback;
  }
}

export function hasSessionHint(): boolean {
  return document.cookie
    .split("; ")
    .some((part) => part.startsWith(`${SESSION_HINT_COOKIE}=`));
}

export function clearSessionHint(): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SESSION_HINT_COOKIE}=; Max-Age=0; path=/; SameSite=Lax${secure}`;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const { data, response } = await getClient().GET("/api/v1/auth/me", {
    cache: "no-store",
  });

  if (response.status === 401) return null;
  if (!response.ok) {
    throw new Error(`Не удалось проверить сессию: HTTP ${response.status}`);
  }

  return data ?? null;
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const { data, error, response } = await getClient().POST(
    "/api/v1/auth/login",
    { body: input },
  );

  if (!response.ok || !data) {
    return {
      ok: false,
      message: messageFromError(error, response.status, "Не удалось войти"),
    };
  }

  return { ok: true, user: data };
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const { data, error, response } = await getClient().POST(
    "/api/v1/auth/register",
    { body: input },
  );

  if (!response.ok || !data) {
    return {
      ok: false,
      message: messageFromError(
        error,
        response.status,
        "Не удалось зарегистрироваться",
      ),
    };
  }

  return { ok: true, user: data };
}

export async function logout(): Promise<void> {
  const { response } = await getClient().POST("/api/v1/auth/logout");

  if (!response.ok) {
    throw new Error(`Не удалось выйти: HTTP ${response.status}`);
  }
}

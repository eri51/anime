"use client";

import type {
  AuthUser,
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from "@/lib/api-types";
import { readApiErrorMessage } from "@/lib/api-error";
import { getBrowserApiClient } from "@/lib/browser-api";

const SESSION_HINT_COOKIE = "kadroteka_session_hint";

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; message: string };

export type ChangePasswordResult =
  | { ok: true }
  | { ok: false; message: string };

export type ForgotPasswordResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export type ResetPasswordResult =
  | { ok: true }
  | { ok: false; message: string };

function messageFromError(
  error: unknown,
  status: number,
  fallback: string,
): string {
  const message = readApiErrorMessage(error);
  if (message) return message;

  switch (status) {
    case 400:
      return "Проверьте поля формы";
    case 401:
      return "Неверный email или пароль";
    case 409:
      return "Пользователь с таким email уже существует";
    case 413:
      return "Изображение больше 8 МБ";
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
  const { data, response } = await getBrowserApiClient().GET("/api/v1/auth/me", {
    cache: "no-store",
  });

  if (response.status === 401) return null;
  if (!response.ok) {
    throw new Error(`Не удалось проверить сессию: HTTP ${response.status}`);
  }

  return data ?? null;
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const { data, error, response } = await getBrowserApiClient().POST(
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
  const { data, error, response } = await getBrowserApiClient().POST(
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

export async function forgotPassword(
  input: ForgotPasswordInput,
): Promise<ForgotPasswordResult> {
  const { data, error, response } = await getBrowserApiClient().POST(
    "/api/v1/auth/forgot-password",
    { body: input },
  );

  if (!response.ok) {
    return {
      ok: false,
      message: messageFromError(
        error,
        response.status,
        "Не удалось запросить восстановление",
      ),
    };
  }

  return {
    ok: true,
    message:
      data?.message ??
      "Если аккаунт с таким email существует, мы отправили ссылку для восстановления.",
  };
}

export async function resetPassword(
  input: ResetPasswordInput,
): Promise<ResetPasswordResult> {
  const { error, response } = await getBrowserApiClient().POST(
    "/api/v1/auth/reset-password",
    { body: input },
  );

  if (!response.ok) {
    return {
      ok: false,
      message: messageFromError(
        error,
        response.status,
        "Не удалось изменить пароль",
      ),
    };
  }

  return { ok: true };
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<AuthResult> {
  const { data, error, response } = await getBrowserApiClient().PATCH(
    "/api/v1/auth/me",
    { body: input },
  );

  if (!response.ok || !data) {
    return {
      ok: false,
      message: messageFromError(
        error,
        response.status,
        "Не удалось сохранить изменения",
      ),
    };
  }

  return { ok: true, user: data };
}

export async function uploadAvatar(file: File): Promise<AuthResult> {
  const formData = new FormData();
  formData.append("file", file);

  const { data, error, response } = await getBrowserApiClient().POST(
    "/api/v1/auth/me/avatar",
    { body: formData as unknown as { file: string } },
  );

  if (!response.ok || !data) {
    return {
      ok: false,
      message: messageFromError(
        error,
        response.status,
        "Не удалось загрузить аватар",
      ),
    };
  }

  return { ok: true, user: data };
}

export async function removeAvatar(): Promise<AuthResult> {
  const { data, error, response } = await getBrowserApiClient().DELETE(
    "/api/v1/auth/me/avatar",
  );

  if (!response.ok || !data) {
    return {
      ok: false,
      message: messageFromError(
        error,
        response.status,
        "Не удалось удалить аватар",
      ),
    };
  }

  return { ok: true, user: data };
}

export async function changePassword(
  input: ChangePasswordInput,
): Promise<ChangePasswordResult> {
  const { error, response } = await getBrowserApiClient().POST(
    "/api/v1/auth/change-password",
    { body: input },
  );

  if (!response.ok) {
    return {
      ok: false,
      message: messageFromError(
        error,
        response.status,
        "Не удалось изменить пароль",
      ),
    };
  }

  return { ok: true };
}

export async function logout(): Promise<void> {
  const { response } = await getBrowserApiClient().POST("/api/v1/auth/logout");

  if (!response.ok) {
    throw new Error(`Не удалось выйти: HTTP ${response.status}`);
  }
}

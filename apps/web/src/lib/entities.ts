import type { AuthorRole, MediaKind } from "@/lib/api-types";

export const AUTHOR_ROLES = [
  "AUTHOR",
  "ARTIST",
  "ORIGINAL_CREATOR",
  "DIRECTOR",
  "SCREENWRITER",
] as const satisfies readonly AuthorRole[];

const AUTHOR_ROLE_LABELS: Record<AuthorRole, string> = {
  AUTHOR: "автор",
  ARTIST: "художник",
  ORIGINAL_CREATOR: "автор идеи",
  DIRECTOR: "режиссёр",
  SCREENWRITER: "сценарист",
};

export function formatAuthorRole(value: AuthorRole): string {
  return AUTHOR_ROLE_LABELS[value];
}

export function formatMediaKind(value: MediaKind): string {
  return value === "MANGA" ? "манга" : "аниме";
}

export function formatAuthorLife(
  birthDate: string | null,
  deathDate: string | null,
): string | null {
  const birth = birthDate?.split("-")[0];
  const death = deathDate?.split("-")[0];

  if (!birth && !death) return null;
  if (birth && death) return `${birth} — ${death}`;
  if (birth) return `род. ${birth}`;
  return `ум. ${death}`;
}

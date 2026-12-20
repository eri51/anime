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

export function formatMediaKindTitle(value: MediaKind): string {
  return value === "MANGA" ? "Манга" : "Аниме";
}

export type FranchisePartLike = {
  kind: MediaKind;
  year: number;
  position: number;
};

export type FranchisePartGroup<T extends FranchisePartLike> = {
  kind: MediaKind;
  label: string;
  items: T[];
};

export function groupFranchiseParts<T extends FranchisePartLike>(
  parts: T[],
): FranchisePartGroup<T>[] {
  const groups: FranchisePartGroup<T>[] = [];

  for (const kind of ["ANIME", "MANGA"] as const) {
    const items = parts
      .filter((part) => part.kind === kind)
      .sort((a, b) => a.year - b.year || a.position - b.position);

    if (items.length > 0) {
      groups.push({ kind, label: formatMediaKindTitle(kind), items });
    }
  }

  return groups;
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

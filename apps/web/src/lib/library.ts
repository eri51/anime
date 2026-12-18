import type { LibraryStatus, MediaKind } from "@/lib/api-types";

export const LIBRARY_STATUSES = [
  "PLANNED",
  "IN_PROGRESS",
  "COMPLETED",
  "ON_HOLD",
  "DROPPED",
] as const satisfies readonly LibraryStatus[];

const STATUS_LABELS: Record<
  LibraryStatus,
  { anime: string; manga: string }
> = {
  PLANNED: { anime: "В планах", manga: "В планах" },
  IN_PROGRESS: { anime: "Смотрю", manga: "Читаю" },
  COMPLETED: { anime: "Просмотрено", manga: "Прочитано" },
  ON_HOLD: { anime: "Отложено", manga: "Отложено" },
  DROPPED: { anime: "Брошено", manga: "Брошено" },
};

const GROUP_LABELS: Record<LibraryStatus, string> = {
  PLANNED: "В планах",
  IN_PROGRESS: "В процессе",
  COMPLETED: "Завершено",
  ON_HOLD: "Отложено",
  DROPPED: "Брошено",
};

export function libraryStatusLabel(
  status: LibraryStatus,
  kind: MediaKind = "ANIME",
): string {
  const labels = STATUS_LABELS[status];
  return kind === "MANGA" ? labels.manga : labels.anime;
}

export function libraryStatusGroupLabel(status: LibraryStatus): string {
  return GROUP_LABELS[status];
}

export function libraryProgressLabel(kind: MediaKind): string {
  return kind === "MANGA" ? "Прочитано глав" : "Просмотрено эпизодов";
}

export function libraryProgressUnit(kind: MediaKind): string {
  return kind === "MANGA" ? "глав" : "эпизодов";
}

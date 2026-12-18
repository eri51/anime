import type {
  AgeRating,
  AiringStatus,
  CoverMotif,
  ExhibitStatus,
  MediaKind,
  PublishStatus,
  Season,
  SourceType,
  TitleFormat,
} from "@/lib/api-types";

export const PUBLISH_STATUSES: PublishStatus[] = [
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
];

export const PUBLISH_STATUS_LABELS: Record<PublishStatus, string> = {
  DRAFT: "Черновик",
  PUBLISHED: "Опубликован",
  ARCHIVED: "В архиве",
};

export const MEDIA_KINDS: MediaKind[] = ["ANIME", "MANGA"];

export const MEDIA_KIND_LABELS: Record<MediaKind, string> = {
  ANIME: "Аниме",
  MANGA: "Манга",
};

export const TITLE_FORMATS: TitleFormat[] = ["TV_SERIES", "MOVIE", "MANGA"];

export const TITLE_FORMAT_LABELS: Record<TitleFormat, string> = {
  TV_SERIES: "ТВ-сериал",
  MOVIE: "Фильм",
  MANGA: "Манга",
};

export const SEASONS: Season[] = ["WINTER", "SPRING", "SUMMER", "FALL"];

export const SEASON_LABELS: Record<Season, string> = {
  WINTER: "Зима",
  SPRING: "Весна",
  SUMMER: "Лето",
  FALL: "Осень",
};

export const AIRING_STATUSES: AiringStatus[] = [
  "RELEASED",
  "ONGOING",
  "ANNOUNCED",
];

export const AIRING_STATUS_LABELS: Record<AiringStatus, string> = {
  RELEASED: "Вышло",
  ONGOING: "Выходит",
  ANNOUNCED: "Анонсировано",
};

export const AGE_RATINGS: AgeRating[] = ["G", "PG", "PG13", "R", "R18"];

export const AGE_RATING_LABELS: Record<AgeRating, string> = {
  G: "G",
  PG: "PG",
  PG13: "PG-13",
  R: "R",
  R18: "R18",
};

export const SOURCE_TYPES: SourceType[] = [
  "ORIGINAL",
  "MANGA",
  "LIGHT_NOVEL",
  "VISUAL_NOVEL",
  "NOVEL",
];

export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  ORIGINAL: "Оригинальный проект",
  MANGA: "Манга",
  LIGHT_NOVEL: "Лайт-новел",
  VISUAL_NOVEL: "Визуальная новелла",
  NOVEL: "Роман",
};

export const EXHIBIT_STATUSES: ExhibitStatus[] = ["READY", "IN_PROGRESS"];

export const EXHIBIT_STATUS_LABELS: Record<ExhibitStatus, string> = {
  READY: "Готов",
  IN_PROGRESS: "В работе",
};

export const COVER_MOTIFS: CoverMotif[] = [
  "DEFAULT",
  "EVA",
  "FRIEREN",
  "STEINS",
  "AOT",
  "BEBOP",
  "MONSTER",
];

export const COVER_MOTIF_LABELS: Record<CoverMotif, string> = {
  DEFAULT: "Стандартный fallback",
  EVA: "Евангелион",
  FRIEREN: "Фрирен",
  STEINS: "Steins;Gate",
  AOT: "Атака титанов",
  BEBOP: "Ковбой Бибоп",
  MONSTER: "Монстр",
};

export function splitNameList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function formatAdminDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

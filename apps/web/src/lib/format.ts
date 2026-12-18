import type { ExhibitStatus, TitleFormat } from "@/lib/api-types";

const TITLE_FORMAT_LABELS: Record<TitleFormat, string> = {
  TV_SERIES: "ТВ-сериал",
  MOVIE: "фильм",
  MANGA: "манга",
};

export function formatTitleFormat(value: TitleFormat): string {
  return TITLE_FORMAT_LABELS[value];
}

export function isExhibitReady(status: ExhibitStatus): boolean {
  return status === "READY";
}

export function formatScore(value: number): string {
  return value.toFixed(1).replace(".", ",");
}

export function formatAxisValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
}

export function padNumber(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}.${month}.${year}`;
}

export function pluralizeRu(
  count: number,
  one: string,
  few: string,
  many: string,
): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

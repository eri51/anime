import type { TitleSummary } from "@/lib/api-types";

export type ExhibitSiblings = {
  index: number;
  total: number;
  next: TitleSummary;
};

/** Соседний экспонат в кольцевом порядке полки. */
export function getExhibitSiblings(
  exhibits: readonly TitleSummary[],
  slug: string,
): ExhibitSiblings | null {
  const index = exhibits.findIndex((title) => title.slug === slug);
  if (index === -1 || exhibits.length === 0) return null;

  return {
    index: index + 1,
    total: exhibits.length,
    next: exhibits[(index + 1) % exhibits.length] ?? exhibits[index],
  };
}

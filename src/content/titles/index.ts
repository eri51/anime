import type { Title } from "@/content/types";
import { evangelion } from "@/content/titles/evangelion";
import { frieren } from "@/content/titles/frieren";
import { upcoming } from "@/content/titles/upcoming";

export const titles: Title[] = [evangelion, frieren, ...upcoming].sort(
  (a, b) => a.order - b.order,
);

export const exhibits = titles.filter((title) => title.status === "exhibit");

export function getTitle(slug: string): Title | undefined {
  return titles.find((title) => title.slug === slug);
}

export function getExhibitBySlug(slug: string): Title | undefined {
  return exhibits.find((title) => title.slug === slug);
}

export function getExhibitSiblings(slug: string): {
  index: number;
  total: number;
  next: Title;
  previous: Title;
} | null {
  const index = exhibits.findIndex((title) => title.slug === slug);
  if (index === -1) return null;
  const total = exhibits.length;
  return {
    index: index + 1,
    total,
    next: exhibits[(index + 1) % total],
    previous: exhibits[(index - 1 + total) % total],
  };
}

export const albumStats = {
  count: titles.length,
  exhibits: exhibits.length,
  average: Number(
    (
      titles.reduce((sum, title) => sum + title.rating.score, 0) / titles.length
    ).toFixed(1),
  ),
};

import type { TitleSummary } from "@/lib/api-types";
import { pluralizeRu } from "@/lib/format";

type EpisodeTitle = Pick<
  TitleSummary,
  | "kind"
  | "format"
  | "airingStatus"
  | "episodesCount"
  | "releasedEpisodesCount"
>;

function formatEpisodeCount(
  count: number,
  kind: EpisodeTitle["kind"],
  format: EpisodeTitle["format"],
): string {
  if (format === "MOVIE") {
    return `${count} ${pluralizeRu(count, "фильм", "фильма", "фильмов")}`;
  }

  if (kind === "MANGA") {
    return `${count} ${pluralizeRu(count, "глава", "главы", "глав")}`;
  }

  return `${count} ${pluralizeRu(count, "эпизод", "эпизода", "эпизодов")}`;
}

export function formatTitleEpisodes(title: EpisodeTitle): string {
  if (title.airingStatus !== "RELEASED") {
    const released =
      title.releasedEpisodesCount === null
        ? "?"
        : String(title.releasedEpisodesCount);
    const total = title.episodesCount > 0 ? String(title.episodesCount) : "?";

    return `${released} / ${total}`;
  }

  if (title.episodesCount <= 0) return "?";

  return formatEpisodeCount(title.episodesCount, title.kind, title.format);
}

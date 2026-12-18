import type { TitleDetailRecord, TitleSummaryRecord } from "./catalog.queries.js";
import type { TitleDetailDto, TitleDto, TitleSummaryDto } from "./dto/title.dto.js";

type TitleRecord = TitleSummaryRecord | TitleDetailRecord;

function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function mapTitleBase(record: TitleRecord): TitleDto {
  return {
    id: record.id,
    slug: record.slug,
    kind: record.kind,
    order: record.order,
    title: record.title,
    original: record.original,
    romaji: record.romaji,
    year: record.year,
    season: record.season,
    format: record.format,
    episodes: record.episodes,
    episodesCount: record.episodesCount,
    airingStatus: record.airingStatus,
    ageRating: record.ageRating,
    source: record.source,
    popularity: record.popularity,
    catalogUpdatedAt: formatDateOnly(record.catalogUpdatedAt),
    logline: record.logline,
    tags: record.tags.map(({ tag }) => tag.name),
    genres: record.genres.map(({ genre }) => genre.name),
    studios: record.studios.map(({ studio }) => studio.name),
    exhibitStatus: record.exhibitStatus,
    coverMotif: record.coverMotif,
    coverImageUrl: record.coverImageUrl,
    theme: {
      bg: record.themeBg,
      ink: record.themeInk,
      accent: record.themeAccent,
      accent2: record.themeAccent2,
      surface: record.themeSurface,
      muted: record.themeMuted,
    },
  };
}

export function toTitleSummary(record: TitleSummaryRecord): TitleSummaryDto {
  if (!record.editorialReview) {
    throw new Error(`Title "${record.slug}" has no editorial review.`);
  }

  return {
    ...mapTitleBase(record),
    editorialReview: {
      score: record.editorialReview.score,
      headline: record.editorialReview.headline,
    },
  };
}

export function toTitleDetail(record: TitleDetailRecord): TitleDetailDto {
  if (!record.editorialReview) {
    throw new Error(`Title "${record.slug}" has no editorial review.`);
  }

  return {
    ...mapTitleBase(record),
    editorialReview: {
      score: record.editorialReview.score,
      headline: record.editorialReview.headline,
      note: record.editorialReview.note,
      finishedAt: formatDateOnly(record.editorialReview.finishedAt),
      axes: record.editorialReview.axes.map((axis) => ({
        label: axis.label,
        value: axis.value,
      })),
    },
    characters: record.characters.map((character) => ({
      id: character.slug,
      name: character.name,
      originalName: character.originalName,
      role: character.role,
      spec: character.spec,
      accent: character.accent,
      quote: character.quote,
      note: character.note,
      imageUrl: character.imageUrl,
    })),
  };
}

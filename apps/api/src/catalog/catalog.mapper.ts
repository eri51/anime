import type { TitleDetailRecord, TitleSummaryRecord } from "./catalog.queries.js";
import type { TitleDetailDto, TitleDto, TitleSummaryDto } from "./dto/title.dto.js";
import {
  buildReaderRating,
  type ReaderRatingContext,
} from "./reader-rating.js";

type TitleRecord = TitleSummaryRecord | TitleDetailRecord;

function formatDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function mapTitleBase(
  record: TitleRecord,
  ratingContext: ReaderRatingContext,
): TitleDto {
  return {
    id: record.id,
    slug: record.slug,
    kind: record.kind,
    title: record.title,
    original: record.original,
    romaji: record.romaji,
    year: record.year,
    season: record.season,
    format: record.format,
    episodesCount: record.episodesCount,
    releasedEpisodesCount: record.releasedEpisodesCount,
    airingStatus: record.airingStatus,
    ageRating: record.ageRating,
    source: record.source,
    catalogUpdatedAt: formatDateOnly(record.catalogUpdatedAt),
    logline: record.logline,
    tags: record.tags.map(({ tag }) => tag.name),
    genres: record.genres.map(({ genre }) => genre.name),
    studios: record.studios.map(({ studio }) => studio.name),
    exhibitStatus: record.exhibitStatus,
    readerRating: buildReaderRating(record.ratings, ratingContext),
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

export function toTitleSummary(
  record: TitleSummaryRecord,
  ratingContext: ReaderRatingContext,
): TitleSummaryDto {
  return mapTitleBase(record, ratingContext);
}

export function toTitleDetail(
  record: TitleDetailRecord,
  ratingContext: ReaderRatingContext,
): TitleDetailDto {
  return {
    ...mapTitleBase(record, ratingContext),
    characters: record.characters.map((entry) => ({
      id: entry.character.slug,
      name: entry.character.name,
      originalName: entry.character.originalName,
      role: entry.role,
      spec: entry.spec,
      accent: entry.accent,
      quote: entry.quote,
      note: entry.note,
      imageUrl: entry.character.imageUrl,
    })),
    authors: record.authors.map(({ author, role }) => ({
      id: author.id,
      slug: author.slug,
      name: author.name,
      originalName: author.originalName,
      role,
    })),
    franchises: record.franchises.map(({ franchise, partLabel, position }) => ({
      id: franchise.id,
      slug: franchise.slug,
      title: franchise.title,
      original: franchise.original,
      description: franchise.description,
      coverImageUrl: franchise.coverImageUrl,
      partLabel,
      position,
      parts: franchise.titles
        .filter((part) => part.title.publishStatus === "PUBLISHED")
        .map((part) => ({
          id: part.title.id,
          slug: part.title.slug,
          title: part.title.title,
          original: part.title.original,
          kind: part.title.kind,
          year: part.title.year,
          partLabel: part.partLabel,
          position: part.position,
          coverImageUrl: part.title.coverImageUrl,
        })),
    })),
  };
}

import type { TitleDetail } from "@kadroteka/api-client";

export type {
  AgeRatingFacet,
  AiringStatusFacet,
  CatalogFacets,
  CatalogSort,
  EditorialAxis,
  EditorialReview,
  EditorialReviewSummary,
  FormatFacet,
  NamedFacet,
  PaginationMeta,
  SeasonFacet,
  SourceFacet,
  TitleCharacter,
  TitleDetail,
  TitleListResponse,
  TitleSummary,
  TitleTheme,
  YearFacet,
} from "@kadroteka/api-client";

export type TitleFormat = TitleDetail["format"];
export type ExhibitStatus = TitleDetail["exhibitStatus"];
export type CoverMotif = TitleDetail["coverMotif"];
export type MediaKind = TitleDetail["kind"];
export type Season = NonNullable<TitleDetail["season"]>;
export type AiringStatus = TitleDetail["airingStatus"];
export type AgeRating = TitleDetail["ageRating"];
export type SourceType = TitleDetail["source"];

import type { TitleDetail } from "@kadroteka/api-client";

export type {
  AgeRatingFacet,
  AiringStatusFacet,
  AuthUser,
  CatalogFacets,
  CatalogSort,
  EditorialAxis,
  EditorialReview,
  EditorialReviewSummary,
  FormatFacet,
  HistoryTitle,
  LibraryEntry,
  LibraryStatus,
  LoginInput,
  NamedFacet,
  PaginationMeta,
  Rating,
  RatingMetricKind,
  RegisterInput,
  SeasonFacet,
  SourceFacet,
  TitleRatingsSummary,
  UpsertLibraryInput,
  UpsertRatingInput,
  TitleCharacter,
  TitleDetail,
  TitleListResponse,
  TitleSummary,
  TitleTheme,
  UserAction,
  UserActionType,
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

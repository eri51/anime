import type { TitleDetail } from "@kadroteka/api-client";

export type {
  AdminEditorialAxisInput,
  AdminEditorialReviewInput,
  AdminRelationType,
  AdminTitle,
  AdminTitleCharacterInput,
  AdminTitleListItem,
  AdminTitleListResponse,
  AdminTitleThemeInput,
  AgeRatingFacet,
  AiringStatusFacet,
  AuthUser,
  ChangePasswordInput,
  CreateAdminTitleInput,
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
  ProfileStats,
  ProfileStatusCount,
  PublicProfile,
  PublicProfileCollection,
  PublishStatus,
  Rating,
  RatingMetricKind,
  RegisterInput,
  SeasonFacet,
  SourceFacet,
  StoredImage,
  StoredObject,
  StoredObjectList,
  TitleRatingsSummary,
  UpsertLibraryInput,
  UpdateAdminTitleInput,
  UpdateProfileInput,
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

import type { TitleDetail } from "@kadroteka/api-client";

export type {
  EditorialAxis,
  EditorialReview,
  EditorialReviewSummary,
  PaginationMeta,
  TagFacet,
  TitleCharacter,
  TitleDetail,
  TitleListResponse,
  TitleSummary,
  TitleTheme,
} from "@kadroteka/api-client";

export type TitleFormat = TitleDetail["format"];
export type ExhibitStatus = TitleDetail["exhibitStatus"];
export type CoverMotif = TitleDetail["coverMotif"];

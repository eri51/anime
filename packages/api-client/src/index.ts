import createClient from "openapi-fetch";

import type { components, paths } from "./schema.js";

export type { components, paths } from "./schema.js";

export type TitleSummary = components["schemas"]["TitleSummaryDto"];
export type TitleDetail = components["schemas"]["TitleDetailDto"];
export type TitleListResponse = components["schemas"]["TitleListResponseDto"];
export type TitleTheme = components["schemas"]["TitleThemeDto"];
export type TitleCharacter = components["schemas"]["TitleCharacterDto"];
export type EditorialReviewSummary =
  components["schemas"]["EditorialReviewSummaryDto"];
export type EditorialReview = components["schemas"]["EditorialReviewDto"];
export type EditorialAxis = components["schemas"]["EditorialAxisDto"];
export type PaginationMeta = components["schemas"]["PaginationMetaDto"];
export type TagFacet = components["schemas"]["TagFacetDto"];

export function createApiClient(baseUrl: string) {
  return createClient<paths>({ baseUrl });
}

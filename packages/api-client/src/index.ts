import createClient from "openapi-fetch";

import type { components, operations, paths } from "./schema.js";

export type { components, operations, paths } from "./schema.js";

export type TitleSummary = components["schemas"]["TitleSummaryDto"];
export type TitleDetail = components["schemas"]["TitleDetailDto"];
export type TitleListResponse = components["schemas"]["TitleListResponseDto"];
export type TitleTheme = components["schemas"]["TitleThemeDto"];
export type TitleCharacter = components["schemas"]["TitleCharacterDto"];
export type TitleAuthor = components["schemas"]["TitleAuthorDto"];
export type TitleFranchise = components["schemas"]["TitleFranchiseDto"];
export type TitleFranchisePart =
  components["schemas"]["TitleFranchisePartDto"];
export type AuthorSummary = components["schemas"]["AuthorSummaryDto"];
export type AuthorDetail = components["schemas"]["AuthorDetailDto"];
export type AuthorWork = components["schemas"]["AuthorWorkDto"];
export type AuthorRole = AuthorWork["role"];
export type CharacterSummary = components["schemas"]["CharacterSummaryDto"];
export type CharacterDetail = components["schemas"]["CharacterDetailDto"];
export type CharacterAppearance =
  components["schemas"]["CharacterAppearanceDto"];
export type FranchiseSummary = components["schemas"]["FranchiseSummaryDto"];
export type FranchiseDetail = components["schemas"]["FranchiseDetailDto"];
export type FranchisePart = components["schemas"]["FranchisePartDto"];
export type ReaderRating = components["schemas"]["ReaderRatingDto"];
export type PaginationMeta = components["schemas"]["PaginationMetaDto"];
export type AuthUser = components["schemas"]["AuthUserDto"];
export type LoginInput = components["schemas"]["LoginDto"];
export type RegisterInput = components["schemas"]["RegisterDto"];
export type ForgotPasswordInput =
  components["schemas"]["ForgotPasswordDto"];
export type ResetPasswordInput = components["schemas"]["ResetPasswordDto"];
export type UpdateProfileInput = components["schemas"]["UpdateProfileDto"];
export type ChangePasswordInput = components["schemas"]["ChangePasswordDto"];
export type PublicProfile = components["schemas"]["PublicProfileDto"];
export type PublicProfileCollection =
  components["schemas"]["PublicProfileCollectionDto"];
export type ProfileStats = components["schemas"]["ProfileStatsDto"];
export type ProfileStatusCount =
  components["schemas"]["ProfileStatusCountDto"];
export type LibraryEntry = components["schemas"]["LibraryEntryDto"];
export type LibraryEntryState = components["schemas"]["LibraryEntryStateDto"];
export type LibraryStatus = LibraryEntry["status"];
export type UpsertLibraryInput = components["schemas"]["UpsertLibraryDto"];
export type Rating = components["schemas"]["RatingDto"];
export type RatingState = components["schemas"]["RatingStateDto"];
export type RatingMetric = Rating["metrics"][number];
export type RatingMetricKind = RatingMetric["metric"];
export type UpsertRatingInput = components["schemas"]["UpsertRatingDto"];
export type RatingMetricSummary =
  components["schemas"]["RatingMetricSummaryDto"];
export type UserAction = components["schemas"]["UserActionDto"];
export type UserActionType = UserAction["type"];
export type UserHistoryResponse =
  components["schemas"]["UserHistoryResponseDto"];
export type HistoryTitle = NonNullable<UserAction["title"]>;
export type TitleRatingsSummary =
  components["schemas"]["TitleRatingsSummaryDto"];
export type CatalogFacets = components["schemas"]["CatalogFacetsDto"];
export type NamedFacet = components["schemas"]["NamedFacetDto"];
export type YearFacet = components["schemas"]["YearFacetDto"];
export type SeasonFacet = components["schemas"]["SeasonFacetDto"];
export type FormatFacet = components["schemas"]["FormatFacetDto"];
export type AiringStatusFacet = components["schemas"]["AiringStatusFacetDto"];
export type AgeRatingFacet = components["schemas"]["AgeRatingFacetDto"];
export type SourceFacet = components["schemas"]["SourceFacetDto"];
export type AdminTitle = components["schemas"]["AdminTitleDto"];
export type AdminTitleListItem =
  components["schemas"]["AdminTitleListItemDto"];
export type AdminTitleListResponse =
  components["schemas"]["AdminTitleListResponseDto"];
export type AdminTitleThemeInput =
  components["schemas"]["AdminTitleThemeInputDto"];
export type AdminRelationType =
  operations["AdminRelationsController_search_v1"]["parameters"]["query"]["type"];
export type AdminRelationsQuery =
  operations["AdminRelationsController_search_v1"]["parameters"]["query"];
export type AdminTitleCharacterInput =
  components["schemas"]["AdminTitleCharacterInputDto"];
export type AdminTitleAuthorInput =
  components["schemas"]["AdminTitleAuthorInputDto"];
export type AdminTitleFranchiseInput =
  components["schemas"]["AdminTitleFranchiseInputDto"];
export type AdminAuthor = components["schemas"]["AdminAuthorDto"];
export type AdminAuthorInput = components["schemas"]["AdminAuthorInputDto"];
export type UpdateAdminAuthorInput =
  components["schemas"]["UpdateAdminAuthorDto"];
export type AdminAuthorList = components["schemas"]["AdminAuthorListDto"];
export type AdminCharacter = components["schemas"]["AdminCharacterDto"];
export type AdminCharacterInput =
  components["schemas"]["AdminCharacterInputDto"];
export type UpdateAdminCharacterInput =
  components["schemas"]["UpdateAdminCharacterDto"];
export type AdminCharacterList =
  components["schemas"]["AdminCharacterListDto"];
export type AdminFranchise = components["schemas"]["AdminFranchiseDto"];
export type AdminFranchiseInput =
  components["schemas"]["AdminFranchiseInputDto"];
export type UpdateAdminFranchiseInput =
  components["schemas"]["UpdateAdminFranchiseDto"];
export type AdminFranchiseList =
  components["schemas"]["AdminFranchiseListDto"];
export type CreateAdminTitleInput =
  components["schemas"]["CreateAdminTitleDto"];
export type UpdateAdminTitleInput =
  components["schemas"]["UpdateAdminTitleDto"];
export type PublishStatus = AdminTitle["publishStatus"];
export type StoredImage = components["schemas"]["StoredImageDto"];
export type StoredObject = components["schemas"]["StoredObjectDto"];
export type StoredObjectList = components["schemas"]["StoredObjectListDto"];

type TitlesListQuery = NonNullable<
  operations["TitlesController_list_v1"]["parameters"]["query"]
>;
export type CatalogSort = NonNullable<TitlesListQuery["sort"]>;

export function createApiClient(baseUrl: string) {
  return createClient<paths>({ baseUrl });
}

import type { ReaderRatingDto } from "./dto/reader-rating.dto.js";

export function buildReaderRating(
  ratings: readonly { overall: number }[],
): ReaderRatingDto {
  const count = ratings.length;
  const average =
    count > 0
      ? ratings.reduce((sum, rating) => sum + rating.overall, 0) / count
      : null;

  return { average, count };
}

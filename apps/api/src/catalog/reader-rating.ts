import type { PrismaService } from "../prisma/prisma.service.js";
import type { ReaderRatingDto } from "./dto/reader-rating.dto.js";

export const READER_RATING_PRIOR_WEIGHT = 10;
const FALLBACK_GLOBAL_AVERAGE = 7.5;

export type ReaderRatingContext = {
  priorMean: number;
  priorWeight: number;
};

export async function getReaderRatingContext(
  prisma: PrismaService,
): Promise<ReaderRatingContext> {
  const aggregate = await prisma.rating.aggregate({
    _avg: { overall: true },
  });

  return {
    priorMean: aggregate._avg.overall ?? FALLBACK_GLOBAL_AVERAGE,
    priorWeight: READER_RATING_PRIOR_WEIGHT,
  };
}

export function buildReaderRating(
  ratings: readonly { overall: number }[],
  context: ReaderRatingContext,
): ReaderRatingDto {
  const count = ratings.length;

  if (count === 0) {
    return { average: null, count };
  }

  const mean =
    ratings.reduce((sum, rating) => sum + rating.overall, 0) / count;
  const weightedAverage =
    (count * mean + context.priorWeight * context.priorMean) /
    (count + context.priorWeight);

  return {
    average: Math.round(weightedAverage * 100) / 100,
    count,
  };
}

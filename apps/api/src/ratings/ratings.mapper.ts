import type { RatingMetricKind } from "../generated/prisma/client.js";
import type { RatingDto } from "./dto/rating.dto.js";
import { RATING_METRICS } from "./ratings.constants.js";

type RatingMetricRecord = {
  metric: RatingMetricKind;
  value: number;
};

export type RatingRecord = {
  titleId: string;
  overall: number;
  createdAt: Date;
  updatedAt: Date;
  metrics: RatingMetricRecord[];
};

export function toRatingDto(record: RatingRecord): RatingDto {
  const values = new Map(
    record.metrics.map((metric) => [metric.metric, metric.value]),
  );

  return {
    titleId: record.titleId,
    overall: record.overall,
    metrics: RATING_METRICS.map((metric) => {
      const value = values.get(metric);

      if (value === undefined) {
        throw new Error(
          `В оценке тайтла ${record.titleId} отсутствует метрика ${metric}.`,
        );
      }

      return { metric, value };
    }),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

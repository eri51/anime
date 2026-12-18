import { RatingMetricKind } from "../generated/prisma/client.js";

export const RATING_METRICS = [
  RatingMetricKind.ATMOSPHERE,
  RatingMetricKind.CHARACTERS,
  RatingMetricKind.STORY,
  RatingMetricKind.WORLD,
  RatingMetricKind.ENDING,
] as const;

export const RATING_METRIC_LABELS: Record<RatingMetricKind, string> = {
  [RatingMetricKind.ATMOSPHERE]: "Атмосфера",
  [RatingMetricKind.CHARACTERS]: "Персонажи",
  [RatingMetricKind.STORY]: "Сюжет",
  [RatingMetricKind.WORLD]: "Мир",
  [RatingMetricKind.ENDING]: "Финал",
};

export function calculateOverallRating(
  metrics: ReadonlyArray<{ value: number }>,
): number {
  return (
    metrics.reduce((sum, metric) => sum + metric.value, 0) /
    RATING_METRICS.length
  );
}

import type {
  Rating,
  RatingMetricKind,
  UpsertRatingInput,
} from "@/lib/api-types";
import { pluralizeRu } from "@/lib/format";

export type RatingMetricInfo = {
  kind: RatingMetricKind;
  label: string;
  hint: string;
};

export const RATING_METRICS = [
  {
    kind: "ATMOSPHERE",
    label: "Атмосфера",
    hint: "Настроение, стиль и погружение",
  },
  {
    kind: "CHARACTERS",
    label: "Персонажи",
    hint: "Характеры, мотивация и взаимодействие",
  },
  {
    kind: "STORY",
    label: "Сюжет",
    hint: "Структура, темп и развитие истории",
  },
  {
    kind: "WORLD",
    label: "Мир",
    hint: "Устройство мира, правила и детали",
  },
  {
    kind: "ENDING",
    label: "Финал",
    hint: "Завершение истории и послевкусие",
  },
] as const satisfies readonly RatingMetricInfo[];

export type RatingDraft = Record<RatingMetricKind, number | null>;

const METRIC_BY_KIND = new Map(
  RATING_METRICS.map((metric) => [metric.kind, metric]),
);

export function ratingMetricLabel(kind: RatingMetricKind): string {
  return METRIC_BY_KIND.get(kind)?.label ?? kind;
}

export function createEmptyRatingDraft(): RatingDraft {
  return {
    ATMOSPHERE: null,
    CHARACTERS: null,
    STORY: null,
    WORLD: null,
    ENDING: null,
  };
}

export function ratingToDraft(rating: Rating): RatingDraft {
  const draft = createEmptyRatingDraft();

  for (const metric of rating.metrics) {
    draft[metric.metric] = metric.value;
  }

  return draft;
}

export function isRatingDraftComplete(
  draft: RatingDraft,
): draft is Record<RatingMetricKind, number> {
  return RATING_METRICS.every((metric) => draft[metric.kind] !== null);
}

export function ratingDraftOverall(draft: RatingDraft): number | null {
  if (!isRatingDraftComplete(draft)) return null;

  const sum = RATING_METRICS.reduce(
    (total, metric) => total + draft[metric.kind],
    0,
  );

  return sum / RATING_METRICS.length;
}

export function toUpsertRatingInput(
  draft: RatingDraft,
): UpsertRatingInput | null {
  if (!isRatingDraftComplete(draft)) return null;

  return {
    metrics: RATING_METRICS.map((metric) => ({
      metric: metric.kind,
      value: draft[metric.kind],
    })),
  };
}

export function formatRatingsCount(count: number): string {
  return `${count} ${pluralizeRu(count, "оценка", "оценки", "оценок")}`;
}

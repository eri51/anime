"use client";

import { useId, useState, type FormEvent } from "react";

import type {
  Rating,
  RatingMetricKind,
  UpsertRatingInput,
} from "@/lib/api-types";
import { formatScore } from "@/lib/format";
import {
  RATING_METRICS,
  createEmptyRatingDraft,
  isRatingDraftComplete,
  ratingDraftOverall,
  ratingToDraft,
  toUpsertRatingInput,
  type RatingDraft,
} from "@/lib/rating-metrics";
import styles from "./TitlePersonalPanel.module.scss";

const SCALE_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

type RatingEditorProps = {
  rating: Rating | null;
  onSubmit: (input: UpsertRatingInput) => Promise<void>;
  onRemove: () => Promise<void>;
};

type PendingAction = "save" | "remove" | null;

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function RatingEditor({
  rating,
  onSubmit,
  onRemove,
}: RatingEditorProps) {
  const id = useId();
  const [draft, setDraft] = useState<RatingDraft>(() =>
    rating ? ratingToDraft(rating) : createEmptyRatingDraft(),
  );
  const [pending, setPending] = useState<PendingAction>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const overall = ratingDraftOverall(draft);
  const complete = isRatingDraftComplete(draft);
  const selectedCount = RATING_METRICS.filter(
    (metric) => draft[metric.kind] !== null,
  ).length;
  const busy = pending !== null;

  function clearFeedback() {
    if (error) setError(null);
    if (notice) setNotice(null);
  }

  function handleMetricChange(kind: RatingMetricKind, value: number) {
    setDraft((current) => ({ ...current, [kind]: value }));
    clearFeedback();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearFeedback();

    const input = toUpsertRatingInput(draft);
    if (!input) {
      setError("Оцените все пять метрик");
      return;
    }

    setPending("save");

    try {
      await onSubmit(input);
      setNotice("Оценка сохранена.");
    } catch (submitError) {
      setError(errorMessage(submitError, "Не удалось сохранить оценку"));
    } finally {
      setPending(null);
    }
  }

  async function handleRemove() {
    clearFeedback();
    setPending("remove");

    try {
      await onRemove();
      setDraft(createEmptyRatingDraft());
      setNotice("Оценка удалена.");
    } catch (removeError) {
      setError(errorMessage(removeError, "Не удалось удалить оценку"));
    } finally {
      setPending(null);
    }
  }

  return (
    <form
      className={styles.ratingForm}
      onSubmit={handleSubmit}
      aria-label="Моя оценка"
    >
      <div className={styles.ratingHead}>
        <div className={styles.overall}>
          <span className={styles.overallLabel}>Средняя</span>
          <strong className={styles.overallValue}>
            {overall === null ? "—" : formatScore(overall)}
          </strong>
          <span className={styles.overallMax}>/ 10</span>
        </div>
        <p className={styles.ratingHint}>
          Целые оценки от 1 до 10. Когда выбраны все пять, появится средняя.
        </p>
      </div>

      <div className={styles.metrics}>
        {RATING_METRICS.map((metric) => {
          const labelId = `${id}-${metric.kind}-label`;

          return (
            <div
              className={styles.metricGroup}
              role="radiogroup"
              aria-labelledby={labelId}
              key={metric.kind}
            >
              <p className={styles.metricLegend} id={labelId}>
                <span className={styles.metricName}>{metric.label}</span>
                <span className={styles.metricHint}>{metric.hint}</span>
              </p>

              <div className={styles.scale}>
                {SCALE_VALUES.map((value) => (
                  <label className={styles.scaleOption} key={value}>
                    <input
                      className={styles.scaleInput}
                      type="radio"
                      name={`${id}-${metric.kind}`}
                      value={value}
                      checked={draft[metric.kind] === value}
                      onChange={() => handleMetricChange(metric.kind, value)}
                      disabled={busy}
                      aria-label={`${value} из 10`}
                    />
                    <span className={styles.scaleNumber}>{value}</span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {notice ? (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      ) : null}

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      {!complete ? (
        <p className={styles.hint}>
          Выбрано {selectedCount} из {RATING_METRICS.length} метрик.
        </p>
      ) : null}

      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={busy || !complete}
        >
          {pending === "save" ? "Сохраняем…" : "Сохранить оценку"}
        </button>

        {rating ? (
          <button
            type="button"
            className={styles.quietButton}
            onClick={handleRemove}
            disabled={busy}
          >
            {pending === "remove" ? "Удаляем…" : "Удалить оценку"}
          </button>
        ) : null}
      </div>
    </form>
  );
}

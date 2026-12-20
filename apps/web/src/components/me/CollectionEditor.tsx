"use client";

import { useEffect, useId, useState } from "react";

import { Checkbox } from "@/components/kit/Checkbox";
import { DatePicker } from "@/components/kit/DatePicker";
import type {
  LibraryEntry,
  LibraryStatus,
  TitleDetail,
  UpsertLibraryInput,
} from "@/lib/api-types";
import { cx } from "@/lib/cx";
import { formatDate } from "@/lib/format";
import {
  LIBRARY_STATUSES,
  libraryProgressLabel,
  libraryProgressUnit,
  libraryStatusLabel,
} from "@/lib/library";
import styles from "./TitlePersonalPanel.module.scss";

type CollectionEditorProps = {
  title: TitleDetail;
  entry: LibraryEntry | null;
  onSave: (input: UpsertLibraryInput) => Promise<void>;
  onRemove: () => Promise<void>;
};

type PendingAction = "status" | "progress" | "dates" | "remove";

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function CollectionEditor({
  title,
  entry,
  onSave,
  onRemove,
}: CollectionEditorProps) {
  const id = useId();
  const statusLabelId = `${id}-status-label`;
  const progressId = `${id}-progress`;
  const datesId = `${id}-dates`;
  const startedId = `${id}-started`;
  const finishedId = `${id}-finished`;

  const [startedAt, setStartedAt] = useState(entry?.startedAt ?? "");
  const [finishedAt, setFinishedAt] = useState(entry?.finishedAt ?? "");
  const [progressDraft, setProgressDraft] = useState(
    entry?.progress != null ? String(entry.progress) : "0",
  );
  const [showDates, setShowDates] = useState(
    Boolean(entry?.startedAt || entry?.finishedAt),
  );
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const busy = pending !== null;
  const progress = entry?.progress ?? 0;
  const completed = entry?.status === "COMPLETED";
  const progressAtLimit =
    title.episodesCount > 0 && progress >= title.episodesCount;
  const progressDirty = Boolean(
    entry && progressDraft.trim() !== String(entry.progress ?? 0),
  );
  const addedAt = entry?.createdAt
    ? formatDate(entry.createdAt.slice(0, 10))
    : null;

  useEffect(() => {
    setProgressDraft(entry?.progress != null ? String(entry.progress) : "0");
  }, [entry?.id, entry?.progress]);

  function clearFeedback() {
    if (error) setError(null);
    if (notice) setNotice(null);
  }

  function inputWith(overrides: Partial<UpsertLibraryInput>): UpsertLibraryInput {
    return {
      status: entry?.status ?? "PLANNED",
      progress: entry?.progress ?? null,
      startedAt: startedAt || null,
      finishedAt: finishedAt || null,
      ...overrides,
    };
  }

  async function save(
    input: UpsertLibraryInput,
    action: PendingAction,
    successMessage: string,
    fallbackError: string,
  ): Promise<void> {
    if (busy) return;

    clearFeedback();
    setPending(action);

    try {
      await onSave(input);
      setNotice(successMessage);
    } catch (saveError) {
      setError(errorMessage(saveError, fallbackError));
    } finally {
      setPending(null);
    }
  }

  function handleStatusChange(nextStatus: LibraryStatus) {
    void save(
      inputWith({ status: nextStatus }),
      "status",
      entry ? "Статус сохранён." : "Тайтл добавлен в коллекцию.",
      "Не удалось сохранить статус",
    );
  }

  function handleProgressStep(delta: number) {
    if (!entry || completed) return;
    if (delta > 0 && progressAtLimit) return;

    const nextProgress = Math.max(0, progress + delta);
    void save(
      inputWith({ progress: nextProgress }),
      "progress",
      "Прогресс сохранён.",
      "Не удалось сохранить прогресс",
    );
  }

  function parseProgressDraft(): { value: number } | { error: string } {
    const unit = libraryProgressUnit(title.kind);
    const trimmed = progressDraft.trim();

    if (trimmed === "") {
      return { error: `Введите целое число ${unit}` };
    }

    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed < 0) {
      return { error: `Введите целое число ${unit}` };
    }

    return {
      value:
        title.episodesCount > 0
          ? Math.min(parsed, title.episodesCount)
          : parsed,
    };
  }

  function handleManualProgress() {
    if (!entry || completed || busy || !progressDirty) return;

    const parsed = parseProgressDraft();
    if ("error" in parsed) {
      clearFeedback();
      setError(parsed.error);
      return;
    }

    setProgressDraft(String(parsed.value));
    void save(
      inputWith({ progress: parsed.value }),
      "progress",
      "Прогресс сохранён.",
      "Не удалось сохранить прогресс",
    );
  }

  function handleDateChange(
    field: "startedAt" | "finishedAt",
    value: string,
  ) {
    if (!entry) return;

    const nextStartedAt = field === "startedAt" ? value : startedAt;
    const nextFinishedAt = field === "finishedAt" ? value : finishedAt;

    if (field === "startedAt") {
      setStartedAt(value);
    } else {
      setFinishedAt(value);
    }

    void save(
      inputWith({
        startedAt: nextStartedAt || null,
        finishedAt: nextFinishedAt || null,
      }),
      "dates",
      "Даты сохранены.",
      "Не удалось сохранить даты",
    );
  }

  async function handleRemove() {
    if (busy) return;

    clearFeedback();
    setPending("remove");

    try {
      await onRemove();
      setStartedAt("");
      setFinishedAt("");
      setShowDates(false);
      setNotice("Тайтл убран из коллекции. Оценка сохранена.");
    } catch (removeError) {
      setError(
        errorMessage(removeError, "Не удалось убрать тайтл из коллекции"),
      );
    } finally {
      setPending(null);
    }
  }

  return (
    <div
      className={styles.form}
      role="group"
      aria-label={`Коллекция: ${title.title}`}
      aria-busy={busy || undefined}
    >
      {entry ? (
        <p className={styles.addedAt}>
          {addedAt
            ? `Добавлено ${addedAt} · статус, кнопки ±1 и даты сохраняются сразу`
            : "Статус, кнопки ±1 и даты сохраняются сразу"}
        </p>
      ) : (
        <p className={styles.hint}>
          Выберите статус — тайтл сразу добавится в коллекцию с сегодняшней
          датой.
        </p>
      )}

      <div className={styles.field}>
        <p className={styles.label} id={statusLabelId}>
          Статус
        </p>
        <div
          className={styles.statusOptions}
          role="group"
          aria-labelledby={statusLabelId}
        >
          {LIBRARY_STATUSES.map((option) => {
            const active = entry?.status === option;

            return (
              <button
                key={option}
                type="button"
                className={cx(
                  styles.statusOption,
                  active && styles.statusOptionActive,
                )}
                aria-pressed={active}
                onClick={() => handleStatusChange(option)}
                disabled={busy}
              >
                {libraryStatusLabel(option, title.kind)}
              </button>
            );
          })}
        </div>
      </div>

      {entry ? (
        <>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={progressId}>
              {libraryProgressLabel(title.kind)}
            </label>
            <div className={styles.progressControl}>
              <button
                type="button"
                className={styles.progressButton}
                onClick={() => handleProgressStep(-1)}
                disabled={busy || progress <= 0 || completed || progressDirty}
                aria-label="Уменьшить прогресс на 1"
              >
                −1
              </button>

              <div className={styles.progressValue}>
                <input
                  id={progressId}
                  className={styles.progressInput}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={title.episodesCount > 0 ? title.episodesCount : undefined}
                  step={1}
                  value={progressDraft}
                  style={{
                    width: `${Math.max(6, String(progressDraft).length + 2)}ch`,
                  }}
                  onChange={(event) => {
                    setProgressDraft(event.target.value);
                    clearFeedback();
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleManualProgress();
                    }
                  }}
                  disabled={busy || completed}
                />
                {title.episodesCount > 0 ? (
                  <small>/ {title.episodesCount}</small>
                ) : null}
                <small>{libraryProgressUnit(title.kind)}</small>
              </div>

              <button
                type="button"
                className={styles.progressButton}
                onClick={() => handleProgressStep(1)}
                disabled={
                  busy || completed || progressAtLimit || progressDirty
                }
                aria-label="Увеличить прогресс на 1"
              >
                +1
              </button>
            </div>

            {progressDirty && !completed ? (
              <div className={styles.progressSave}>
                <button
                  type="button"
                  className={styles.quietButton}
                  onClick={() => handleManualProgress()}
                  disabled={busy || completed}
                >
                  {pending === "progress"
                    ? "Сохраняем…"
                    : "Сохранить число"}
                </button>
              </div>
            ) : null}

            {completed && title.episodesCount > 0 ? (
              <p className={styles.hint}>
                При статусе «{libraryStatusLabel("COMPLETED", title.kind)}»
                прогресс равен полному числу{" "}
                {libraryProgressUnit(title.kind)}.
              </p>
            ) : null}
          </div>

          <div className={styles.field}>
            <label className={styles.dateToggle}>
              <Checkbox
                size="sm"
                checked={showDates}
                onChange={(event) => {
                  setShowDates(event.target.checked);
                  clearFeedback();
                }}
                aria-controls={datesId}
                disabled={busy}
              />
              <span>Указать даты вручную</span>
            </label>

            {showDates ? (
              <div className={styles.dateRow} id={datesId}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor={startedId}>
                    Начато
                  </label>
                  <DatePicker
                    id={startedId}
                    value={startedAt}
                    onChange={(value) => handleDateChange("startedAt", value)}
                    placeholder="дд.мм.гггг"
                    clearable
                    disabled={busy}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor={finishedId}>
                    Завершено
                  </label>
                  <DatePicker
                    id={finishedId}
                    value={finishedAt}
                    onChange={(value) => handleDateChange("finishedAt", value)}
                    placeholder="дд.мм.гггг"
                    clearable
                    disabled={busy}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </>
      ) : null}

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

      {entry ? (
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.quietButton}
            onClick={() => void handleRemove()}
            disabled={busy}
          >
            {pending === "remove" ? "Убираем…" : "Убрать из коллекции"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

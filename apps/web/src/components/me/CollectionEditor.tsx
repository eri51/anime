"use client";

import { useId, useState, type FormEvent } from "react";

import type {
  LibraryEntry,
  LibraryStatus,
  TitleDetail,
  UpsertLibraryInput,
} from "@/lib/api-types";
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

type PendingAction = "save" | "remove" | null;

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
  const statusId = `${id}-status`;
  const progressId = `${id}-progress`;
  const startedId = `${id}-started`;
  const finishedId = `${id}-finished`;

  const [status, setStatus] = useState<LibraryStatus>(
    entry?.status ?? "PLANNED",
  );
  const [progress, setProgress] = useState(
    entry?.progress != null ? String(entry.progress) : "",
  );
  const [startedAt, setStartedAt] = useState(entry?.startedAt ?? "");
  const [finishedAt, setFinishedAt] = useState(entry?.finishedAt ?? "");
  const [pending, setPending] = useState<PendingAction>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const busy = pending !== null;

  function clearFeedback() {
    if (error) setError(null);
    if (notice) setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearFeedback();

    const parsedProgress =
      progress.trim() === "" ? null : Number(progress);

    if (
      parsedProgress !== null &&
      (!Number.isInteger(parsedProgress) || parsedProgress < 0)
    ) {
      setError("Прогресс должен быть целым неотрицательным числом");
      return;
    }

    setPending("save");

    try {
      await onSave({
        status,
        progress: parsedProgress,
        startedAt: startedAt || null,
        finishedAt: finishedAt || null,
      });
      setNotice(
        entry
          ? "Запись в коллекции обновлена."
          : "Тайтл добавлен в коллекцию.",
      );
    } catch (submitError) {
      setError(
        errorMessage(submitError, "Не удалось сохранить запись коллекции"),
      );
    } finally {
      setPending(null);
    }
  }

  async function handleRemove() {
    clearFeedback();
    setPending("remove");

    try {
      await onRemove();
      setStatus("PLANNED");
      setProgress("");
      setStartedAt("");
      setFinishedAt("");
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
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      aria-label={`Коллекция: ${title.title}`}
    >
      <div className={styles.field}>
        <label className={styles.label} htmlFor={statusId}>
          Статус
        </label>
        <select
          id={statusId}
          className={styles.select}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as LibraryStatus);
            clearFeedback();
          }}
          disabled={busy}
        >
          {LIBRARY_STATUSES.map((option) => (
            <option key={option} value={option}>
              {libraryStatusLabel(option, title.kind)}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={progressId}>
          {libraryProgressLabel(title.kind)}
        </label>
        <input
          id={progressId}
          className={styles.input}
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          value={progress}
          onChange={(event) => {
            setProgress(event.target.value);
            clearFeedback();
          }}
          disabled={busy}
          placeholder="—"
        />
        {title.episodesCount > 0 ? (
          <p className={styles.hint}>
            Всего: {title.episodesCount} {libraryProgressUnit(title.kind)}.
          </p>
        ) : null}
      </div>

      <div className={styles.dateRow}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={startedId}>
            Начато
          </label>
          <input
            id={startedId}
            className={styles.input}
            type="date"
            value={startedAt}
            onChange={(event) => {
              setStartedAt(event.target.value);
              clearFeedback();
            }}
            disabled={busy}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={finishedId}>
            Завершено
          </label>
          <input
            id={finishedId}
            className={styles.input}
            type="date"
            value={finishedAt}
            onChange={(event) => {
              setFinishedAt(event.target.value);
              clearFeedback();
            }}
            disabled={busy}
          />
        </div>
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

      <div className={styles.actions}>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={busy}
        >
          {pending === "save"
            ? "Сохраняем…"
            : entry
              ? "Сохранить"
              : "Добавить в коллекцию"}
        </button>

        {entry ? (
          <button
            type="button"
            className={styles.quietButton}
            onClick={handleRemove}
            disabled={busy}
          >
            {pending === "remove" ? "Убираем…" : "Убрать из коллекции"}
          </button>
        ) : null}
      </div>
    </form>
  );
}

"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
} from "react";

import type { LibraryEntry } from "@/lib/api-types";
import { libraryProgressLabel } from "@/lib/library";
import { saveLibraryEntry } from "@/lib/me-client";
import styles from "./CollectionView.module.scss";

type CollectionProgressEditorProps = {
  entry: LibraryEntry;
  onSaved: (entry: LibraryEntry) => void;
};

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function parseDraft(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;

  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export function CollectionProgressEditor({
  entry,
  onSaved,
}: CollectionProgressEditorProps) {
  const title = entry.title;
  const locked = entry.status === "COMPLETED";
  const maxProgress = title.episodesCount > 0 ? title.episodesCount : null;
  const savedProgress = entry.progress ?? 0;
  const [draft, setDraft] = useState(String(savedProgress));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(String(savedProgress));
  }, [entry.id, savedProgress]);

  function clampProgress(value: number): number {
    const nonNegative = Math.max(0, Math.trunc(value));
    return maxProgress === null ? nonNegative : Math.min(nonNegative, maxProgress);
  }

  async function commit(nextValue: number): Promise<void> {
    if (locked || pending) return;

    const next = clampProgress(nextValue);
    setDraft(String(next));

    if (next === savedProgress) {
      setError(null);
      return;
    }

    setPending(true);
    setError(null);

    try {
      const saved = await saveLibraryEntry(title.id, {
        status: entry.status,
        progress: next,
        startedAt: entry.startedAt,
        finishedAt: entry.finishedAt,
      });

      setDraft(saved.progress === null ? "0" : String(saved.progress));
      onSaved(saved);
    } catch (saveError: unknown) {
      setDraft(String(savedProgress));
      setError(errorMessage(saveError, "Не удалось сохранить прогресс"));
    } finally {
      setPending(false);
    }
  }

  function currentDraftValue(): number {
    return parseDraft(draft) ?? savedProgress;
  }

  function step(delta: number) {
    if (pending || locked) return;

    const next = clampProgress(currentDraftValue() + delta);
    void commit(next);
  }

  function handleDraftChange(event: ChangeEvent<HTMLInputElement>) {
    setDraft(event.target.value.replace(/\D/g, ""));
    if (error) setError(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      const parsed = parseDraft(draft);

      if (parsed === null) {
        setDraft(String(savedProgress));
        return;
      }

      void commit(parsed);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setDraft(String(savedProgress));
      setError(null);
    }
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    const related = event.relatedTarget;
    if (
      related instanceof Node &&
      rootRef.current?.contains(related)
    ) {
      return;
    }

    const parsed = parseDraft(draft);
    if (parsed === null) {
      setDraft(String(savedProgress));
      return;
    }

    if (parsed !== savedProgress) {
      void commit(parsed);
    }
  }

  const currentValue = currentDraftValue();
  const minusDisabled = pending || locked || currentValue <= 0;
  const plusDisabled =
    pending ||
    locked ||
    (maxProgress !== null && currentValue >= maxProgress);

  return (
    <div
      ref={rootRef}
      className={styles.progressEditor}
      aria-busy={pending}
      title={
        locked
          ? "При статусе «Просмотрено» прогресс фиксируется"
          : undefined
      }
    >
      <span className={styles.progressLabel}>
        {libraryProgressLabel(title.kind)}
      </span>

      <div className={styles.progressControls}>
        <button
          type="button"
          className={styles.progressButton}
          aria-label={`Уменьшить прогресс «${title.title}» на 1`}
          disabled={minusDisabled}
          onClick={() => step(-1)}
        >
          −
        </button>
        <input
          className={styles.progressInput}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={draft}
          style={{ width: `${Math.max(5, String(draft).length + 2)}ch` }}
          disabled={pending || locked}
          aria-label={`${libraryProgressLabel(title.kind)}: ${title.title}`}
          onChange={handleDraftChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
        <span className={styles.progressTotal}>
          / {maxProgress === null ? "?" : maxProgress}
        </span>
        <button
          type="button"
          className={styles.progressButton}
          aria-label={`Увеличить прогресс «${title.title}» на 1`}
          disabled={plusDisabled}
          onClick={() => step(1)}
        >
          +
        </button>
      </div>

      {error ? (
        <span className={styles.progressError} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

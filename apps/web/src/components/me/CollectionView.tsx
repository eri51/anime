"use client";

import {
  closestCorners,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type ScreenReaderInstructions,
} from "@dnd-kit/core";
import Link from "next/link";
import { useEffect, useState } from "react";

import { SiteHeader } from "@/components/site/SiteHeader";
import type { LibraryEntry, LibraryStatus } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import {
  DISPLAY_MODES,
  DISPLAY_MODE_LABELS,
  type DisplayMode,
} from "@/lib/display-mode";
import { formatScore, pluralizeRu } from "@/lib/format";
import {
  LIBRARY_STATUSES,
  libraryStatusGroupLabel,
} from "@/lib/library";
import { fetchMyLibrary, saveLibraryEntry } from "@/lib/me-client";
import { withNextPath } from "@/lib/next-path";
import { useViewer } from "@/lib/use-viewer";
import { CollectionEntry } from "./CollectionEntry";
import styles from "./CollectionView.module.scss";

type CollectionSort = "updated" | "title" | "rating";

const COLLECTION_SORT_OPTIONS: readonly {
  value: CollectionSort;
  label: string;
}[] = [
  { value: "updated", label: "По дате" },
  { value: "title", label: "По названию" },
  { value: "rating", label: "По оценке" },
];

const dragScreenReaderInstructions: ScreenReaderInstructions = {
  draggable:
    "Нажмите пробел или Enter, чтобы начать перетаскивание тайтла. Стрелки перемещают его между категориями, пробел или Enter завершает перетаскивание, Escape отменяет.",
};

const dragAnnouncements: Announcements = {
  onDragStart({ active }) {
    const title = active.data.current?.title ?? active.id;
    return `Перетаскивание «${title}».`;
  },
  onDragOver({ active, over }) {
    const title = active.data.current?.title ?? active.id;
    const status = over
      ? LIBRARY_STATUSES.find((item) => item === String(over.id))
      : null;

    return status
      ? `«${title}» над категорией «${libraryStatusGroupLabel(status)}».`
      : `«${title}» вне категорий.`;
  },
  onDragEnd({ active, over }) {
    const title = active.data.current?.title ?? active.id;
    const status = over
      ? LIBRARY_STATUSES.find((item) => item === String(over.id))
      : null;

    return status
      ? `«${title}» перемещён в категорию «${libraryStatusGroupLabel(status)}».`
      : `Перемещение «${title}» отменено.`;
  },
  onDragCancel({ active }) {
    const title = active.data.current?.title ?? active.id;
    return `Перетаскивание «${title}» отменено.`;
  },
};

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function compareTitles(a: LibraryEntry, b: LibraryEntry): number {
  return a.title.title.localeCompare(b.title.title, "ru", {
    sensitivity: "base",
  });
}

function sortGroupEntries(
  groupEntries: readonly LibraryEntry[],
  sort: CollectionSort,
): LibraryEntry[] {
  if (sort === "updated") return [...groupEntries];

  const sorted = [...groupEntries];

  if (sort === "title") {
    return sorted.sort(compareTitles);
  }

  return sorted.sort((a, b) => {
    const aRating = a.rating?.overall;
    const bRating = b.rating?.overall;

    if (aRating === undefined && bRating === undefined) {
      return compareTitles(a, b);
    }
    if (aRating === undefined) return 1;
    if (bRating === undefined) return -1;
    if (bRating !== aRating) return bRating - aRating;
    return compareTitles(a, b);
  });
}

type CollectionGroupProps = {
  status: LibraryStatus;
  entries: readonly LibraryEntry[];
  view: DisplayMode;
  onSaved: (entry: LibraryEntry) => void;
};

function CollectionGroup({
  status,
  entries,
  view,
  onSaved,
}: CollectionGroupProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      className={cx(styles.group, isOver && styles.groupOver)}
      aria-labelledby={`collection-group-${status}`}
    >
      <div className={styles.groupHead}>
        <h2
          className={styles.groupTitle}
          id={`collection-group-${status}`}
        >
          {libraryStatusGroupLabel(status)}
        </h2>
        <span className={styles.groupCount}>
          {entries.length}{" "}
          {pluralizeRu(entries.length, "тайтл", "тайтла", "тайтлов")}
        </span>
        <span className={styles.groupRule} aria-hidden="true" />
      </div>

      {entries.length > 0 ? (
        <ul
          className={cx(
            styles.grid,
            view === "compact" && styles.gridCompact,
            view === "list" && styles.gridList,
            view === "compact-list" && styles.gridCompactList,
          )}
        >
          {entries.map((entry) => (
            <CollectionEntry
              key={entry.id}
              entry={entry}
              variant={view}
              onSaved={onSaved}
            />
          ))}
        </ul>
      ) : (
        <p className={styles.groupEmpty}>
          {isOver
            ? "Отпустите тайтл здесь"
            : "Пока пусто — перетащите сюда тайтл"}
        </p>
      )}
    </section>
  );
}

export function CollectionView() {
  const viewer = useViewer();
  const [entries, setEntries] = useState<LibraryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<DisplayMode>("cards");
  const [sort, setSort] = useState<CollectionSort>("updated");
  const [moveError, setMoveError] = useState<string | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor),
  );

  useEffect(() => {
    let active = true;
    setError(null);
    setMoveError(null);

    if (viewer === undefined) {
      return () => {
        active = false;
      };
    }

    if (viewer === null) {
      setEntries(null);
      return () => {
        active = false;
      };
    }

    setEntries(null);
    fetchMyLibrary()
      .then((items) => {
        if (active) setEntries(items);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Не удалось загрузить коллекцию"));
        }
      });

    return () => {
      active = false;
    };
  }, [viewer]);

  const ratings =
    entries?.flatMap((entry) => (entry.rating ? [entry.rating] : [])) ?? [];
  const averageRating =
    ratings.length > 0
      ? ratings.reduce((sum, rating) => sum + rating.overall, 0) /
        ratings.length
      : null;

  const groups = LIBRARY_STATUSES.map((status) => ({
    status,
    entries: sortGroupEntries(
      (entries ?? []).filter((entry) => entry.status === status),
      sort,
    ),
  }));

  function handleEntrySaved(saved: LibraryEntry) {
    setEntries(
      (current) =>
        current?.map((entry) => (entry.id === saved.id ? saved : entry)) ??
        current,
    );
  }

  async function moveEntry(entry: LibraryEntry, targetStatus: LibraryStatus) {
    if (movingId) return;

    setMoveError(null);
    setMovingId(entry.id);
    setEntries(
      (current) =>
        current?.map((item) =>
          item.id === entry.id ? { ...item, status: targetStatus } : item,
        ) ?? current,
    );

    try {
      const saved = await saveLibraryEntry(entry.title.id, {
        status: targetStatus,
        progress: entry.progress,
        startedAt: entry.startedAt,
        finishedAt: entry.finishedAt,
      });

      setEntries(
        (current) =>
          current?.map((item) => (item.id === saved.id ? saved : item)) ??
          current,
      );
    } catch (moveFailure: unknown) {
      setEntries(
        (current) =>
          current?.map((item) => (item.id === entry.id ? entry : item)) ??
          current,
      );
      setMoveError(
        errorMessage(moveFailure, "Не удалось переместить тайтл"),
      );
    } finally {
      setMovingId(null);
    }
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || !entries) return;

    const entry = entries.find((item) => item.id === String(active.id));
    const targetStatus = LIBRARY_STATUSES.find(
      (status) => status === String(over.id),
    );

    if (!entry || !targetStatus || entry.status === targetStatus) return;
    void moveEntry(entry, targetStatus);
  }

  return (
    <main className={styles.page}>
      <SiteHeader center="Коллекция / Том I" />

      <section className={styles.hero} aria-labelledby="collection-title">
        <div>
          <p className={styles.heroKicker}>Личный архив / Том I</p>
          <h1 className={styles.heroTitle} id="collection-title">
            Моя <span>коллекция</span>
          </h1>
        </div>

        <div className={styles.heroSide}>
          <p className={styles.heroLead}>
            Статусы, прогресс и личные оценки из пяти метрик — в одном месте.
            Коллекция собирается со страниц тайтлов.
          </p>

          <Link href="/me/history" className={styles.textLink}>
            История действий <span aria-hidden="true">↗</span>
          </Link>

          {entries ? (
            <dl className={styles.stats}>
              <div className={styles.stat}>
                <dt className={styles.statLabel}>Тайтлов</dt>
                <dd className={styles.statValue}>{entries.length}</dd>
              </div>
              <div className={styles.stat}>
                <dt className={styles.statLabel}>С оценкой</dt>
                <dd className={styles.statValue}>{ratings.length}</dd>
              </div>
              <div className={styles.stat}>
                <dt className={styles.statLabel}>Средняя</dt>
                <dd className={styles.statValue}>
                  {averageRating === null ? "—" : formatScore(averageRating)}
                </dd>
              </div>
            </dl>
          ) : null}
        </div>
      </section>

      <div className={styles.content}>
        {viewer === undefined ? (
          <p className={styles.loadingState} role="status">
            Проверяем личный билет…
          </p>
        ) : viewer === null ? (
          <div className={styles.gate}>
            <div className={styles.gateCopy}>
              <p className={styles.gateKicker}>Личный архив</p>
              <h2 className={styles.gateTitle}>
                Войдите, чтобы увидеть свою коллекцию
              </h2>
              <p className={styles.gateText}>
                Статусы, прогресс и оценки привязаны к аккаунту читателя.
              </p>
            </div>
            <div className={styles.gateActions}>
              <Link
                href={withNextPath("/login", "/me/collection")}
                className={styles.primaryLink}
              >
                Войти
              </Link>
              <Link
                href={withNextPath("/register", "/me/collection")}
                className={styles.textLink}
              >
                Зарегистрироваться
              </Link>
            </div>
          </div>
        ) : error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : entries === null ? (
          <p className={styles.loadingState} role="status">
            Загружаем коллекцию…
          </p>
        ) : entries.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyKicker}>Пока пусто</p>
            <p className={styles.emptyTitle}>
              В коллекции ещё нет историй
            </p>
            <p className={styles.emptyText}>
              Откройте страницу тайтла и выберите статус — запись появится
              здесь.
            </p>
            <Link href="/catalog" className={styles.emptyLink}>
              Открыть каталог
            </Link>
          </div>
        ) : (
          <div className={styles.board}>
            <div className={styles.controls}>
              <div className={styles.controlGroup}>
                <span className={styles.controlLabel}>Вид</span>
                <div
                  className={styles.segmented}
                  role="group"
                  aria-label="Вид коллекции"
                >
                  {DISPLAY_MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      className={cx(
                        styles.segment,
                        view === mode && styles.segmentActive,
                      )}
                      aria-pressed={view === mode}
                      onClick={() => setView(mode)}
                    >
                      {DISPLAY_MODE_LABELS[mode]}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.controlGroup}>
                <span className={styles.controlLabel}>Сортировка</span>
                <div
                  className={styles.segmented}
                  role="group"
                  aria-label="Сортировка внутри категорий"
                >
                  {COLLECTION_SORT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={cx(
                        styles.segment,
                        sort === option.value && styles.segmentActive,
                      )}
                      aria-pressed={sort === option.value}
                      onClick={() => setSort(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <p className={styles.dragHint}>
                Перетаскивайте карточки за ручку между категориями
              </p>
            </div>

            {moveError ? (
              <p className={styles.error} role="alert">
                {moveError}
              </p>
            ) : null}

            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              accessibility={{
                screenReaderInstructions: dragScreenReaderInstructions,
                announcements: dragAnnouncements,
              }}
              onDragEnd={handleDragEnd}
            >
              {groups.map((group) => (
                <CollectionGroup
                  key={group.status}
                  status={group.status}
                  entries={group.entries}
                  view={view}
                  onSaved={handleEntrySaved}
                />
              ))}
            </DndContext>
          </div>
        )}
      </div>

      <footer className={styles.footer}>
        <p className={styles.footerBrand}>
          EDELWEISS <span>Том I</span>
        </p>
        <p className={styles.footerNote}>
          Личный архив: статусы, прогресс и оценки из пяти метрик.
        </p>
        <Link href="/" className={styles.footerLink}>
          На полку <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AuthMenu } from "@/components/auth/AuthMenu";
import type { LibraryEntry } from "@/lib/api-types";
import { formatScore, pluralizeRu } from "@/lib/format";
import {
  LIBRARY_STATUSES,
  libraryStatusGroupLabel,
} from "@/lib/library";
import { fetchMyLibrary } from "@/lib/me-client";
import { withNextPath } from "@/lib/next-path";
import { useViewer } from "@/lib/use-viewer";
import { CollectionCard } from "./CollectionCard";
import styles from "./CollectionView.module.scss";

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function CollectionView() {
  const viewer = useViewer();
  const [entries, setEntries] = useState<LibraryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setError(null);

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
    entries: (entries ?? []).filter((entry) => entry.status === status),
  })).filter((group) => group.entries.length > 0);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand} aria-label="Кадротека — на главную">
          <span className={styles.brandMark} aria-hidden="true" />
          <span>Кадротека</span>
        </Link>

        <p className={styles.headerCenter}>Коллекция / Том I</p>

        <div className={styles.headerActions}>
          <AuthMenu showCollectionLink={false} showHistoryLink />
          <Link href="/" className={styles.headerBack}>
            <span aria-hidden="true">←</span>
            На полку
          </Link>
        </div>
      </header>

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
          groups.map((group) => (
            <section
              className={styles.group}
              aria-labelledby={`collection-group-${group.status}`}
              key={group.status}
            >
              <div className={styles.groupHead}>
                <h2
                  className={styles.groupTitle}
                  id={`collection-group-${group.status}`}
                >
                  {libraryStatusGroupLabel(group.status)}
                </h2>
                <span className={styles.groupCount}>
                  {group.entries.length}{" "}
                  {pluralizeRu(
                    group.entries.length,
                    "тайтл",
                    "тайтла",
                    "тайтлов",
                  )}
                </span>
                <span className={styles.groupRule} aria-hidden="true" />
              </div>

              <ul className={styles.grid}>
                {group.entries.map((entry) => (
                  <li key={entry.id}>
                    <CollectionCard entry={entry} />
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>

      <footer className={styles.footer}>
        <p className={styles.footerBrand}>
          Кадротека <span>Том I</span>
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

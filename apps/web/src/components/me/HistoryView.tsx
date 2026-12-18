"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { AuthMenu } from "@/components/auth/AuthMenu";
import type { UserAction } from "@/lib/api-types";
import { pluralizeRu } from "@/lib/format";
import {
  describeUserAction,
  formatHistoryDay,
  formatHistoryTime,
  historyDayKey,
} from "@/lib/history";
import { fetchMyHistory } from "@/lib/me-client";
import { withNextPath } from "@/lib/next-path";
import { useViewer } from "@/lib/use-viewer";
import styles from "./HistoryView.module.scss";

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

type HistoryDayGroup = {
  key: string;
  label: string;
  items: UserAction[];
};

function groupHistory(actions: readonly UserAction[]): HistoryDayGroup[] {
  const groups = new Map<string, HistoryDayGroup>();

  for (const action of actions) {
    const key = historyDayKey(action.createdAt);
    const existing = groups.get(key);

    if (existing) {
      existing.items.push(action);
    } else {
      groups.set(key, {
        key,
        label: formatHistoryDay(action.createdAt),
        items: [action],
      });
    }
  }

  return [...groups.values()];
}

export function HistoryView() {
  const viewer = useViewer();
  const [actions, setActions] = useState<UserAction[] | null>(null);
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
      setActions(null);
      return () => {
        active = false;
      };
    }

    setActions(null);
    fetchMyHistory()
      .then((items) => {
        if (active) setActions(items);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Не удалось загрузить историю"));
        }
      });

    return () => {
      active = false;
    };
  }, [viewer]);

  const groups = useMemo(() => groupHistory(actions ?? []), [actions]);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link
          href="/"
          className={styles.brand}
          aria-label="Кадротека — на главную"
        >
          <span className={styles.brandMark} aria-hidden="true" />
          <span>Кадротека</span>
        </Link>

        <p className={styles.headerCenter}>История / Том I</p>

        <div className={styles.headerActions}>
          <AuthMenu />
          <Link href="/" className={styles.headerBack}>
            <span aria-hidden="true">←</span>
            На полку
          </Link>
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="history-title">
        <div>
          <p className={styles.heroKicker}>Личный архив / Том I</p>
          <h1 className={styles.heroTitle} id="history-title">
            История <span>действий</span>
          </h1>
        </div>

        <div className={styles.heroSide}>
          <p className={styles.heroLead}>
            Все действия с коллекцией, оценками и аккаунтом — в одном списке.
            Новые записи сверху.
          </p>

          {actions ? (
            <dl className={styles.stats}>
              <div className={styles.stat}>
                <dt className={styles.statLabel}>Действий</dt>
                <dd className={styles.statValue}>{actions.length}</dd>
              </div>
              <div className={styles.stat}>
                <dt className={styles.statLabel}>Дней</dt>
                <dd className={styles.statValue}>{groups.length}</dd>
              </div>
            </dl>
          ) : null}

          <Link href="/me/collection" className={styles.heroLink}>
            Моя коллекция <span aria-hidden="true">↗</span>
          </Link>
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
                Войдите, чтобы увидеть историю действий
              </h2>
              <p className={styles.gateText}>
                История коллекции, оценок и входов привязана к аккаунту
                читателя.
              </p>
            </div>
            <div className={styles.gateActions}>
              <Link
                href={withNextPath("/login", "/me/history")}
                className={styles.primaryLink}
              >
                Войти
              </Link>
              <Link
                href={withNextPath("/register", "/me/history")}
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
        ) : actions === null ? (
          <p className={styles.loadingState} role="status">
            Загружаем историю действий…
          </p>
        ) : actions.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyKicker}>Пока пусто</p>
            <p className={styles.emptyTitle}>Действий пока нет</p>
            <p className={styles.emptyText}>
              Добавьте тайтл в коллекцию, отметьте прогресс или выставьте
              оценку — всё это появится здесь.
            </p>
            <Link href="/catalog" className={styles.emptyLink}>
              Открыть каталог
            </Link>
          </div>
        ) : (
          groups.map((group) => (
            <section
              key={group.key}
              className={styles.group}
              aria-labelledby={`history-day-${group.key}`}
            >
              <div className={styles.groupHead}>
                <h2
                  className={styles.groupTitle}
                  id={`history-day-${group.key}`}
                >
                  {group.label}
                </h2>
                <span className={styles.groupCount}>
                  {group.items.length}{" "}
                  {pluralizeRu(
                    group.items.length,
                    "действие",
                    "действия",
                    "действий",
                  )}
                </span>
                <span className={styles.groupRule} aria-hidden="true" />
              </div>

              <ol className={styles.timeline}>
                {group.items.map((action) => {
                  const description = describeUserAction(action);
                  const title = action.title;

                  return (
                    <li key={action.id} className={styles.item}>
                      <time
                        className={styles.time}
                        dateTime={action.createdAt}
                      >
                        {formatHistoryTime(action.createdAt)}
                      </time>

                      <div className={styles.itemBody}>
                        {title ? (
                          <>
                            <p className={styles.itemLabel}>
                              {description.label}
                            </p>
                            <Link
                              href={`/title/${title.slug}`}
                              className={styles.itemTitle}
                            >
                              {title.title}
                            </Link>
                          </>
                        ) : (
                          <p className={styles.itemTitleStandalone}>
                            {description.label}
                          </p>
                        )}

                        {description.detail ? (
                          <p className={styles.itemDetail}>
                            {description.detail}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))
        )}
      </div>

      <footer className={styles.footer}>
        <p className={styles.footerBrand}>
          Кадротека <span>Том I</span>
        </p>
        <p className={styles.footerNote}>
          Личный архив: история действий с коллекцией, оценками и аккаунтом.
        </p>
        <Link href="/" className={styles.footerLink}>
          На полку <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </main>
  );
}

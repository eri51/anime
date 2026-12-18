"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

import type { AdminTitleListResponse } from "@/lib/api-types";
import type { MediaKind, PublishStatus } from "@/lib/api-types";
import { fetchAdminTitles } from "@/lib/admin-client";
import {
  EXHIBIT_STATUS_LABELS,
  MEDIA_KIND_LABELS,
  MEDIA_KINDS,
  PUBLISH_STATUSES,
  PUBLISH_STATUS_LABELS,
  TITLE_FORMAT_LABELS,
} from "@/lib/admin";
import { cx } from "@/lib/cx";
import { formatDate } from "@/lib/format";
import { AdminShell } from "./AdminShell";
import styles from "./AdminView.module.scss";

const PAGE_SIZE = 50;

const PUBLISH_BADGE_CLASS: Record<PublishStatus, string> = {
  DRAFT: styles.statusDraft,
  PUBLISHED: styles.statusPublished,
  ARCHIVED: styles.statusArchived,
};

export function AdminTitlesView() {
  return (
    <AdminShell>
      <AdminTitlesContent />
    </AdminShell>
  );
}

function AdminTitlesContent() {
  const [searchInput, setSearchInput] = useState("");
  const [statusInput, setStatusInput] = useState<PublishStatus | "">("");
  const [kindInput, setKindInput] = useState<MediaKind | "">("");
  const [query, setQuery] = useState<{
    search: string;
    publishStatus: PublishStatus | "";
    kind: MediaKind | "";
    page: number;
  }>({
    search: "",
    publishStatus: "",
    kind: "",
    page: 1,
  });
  const [data, setData] = useState<AdminTitleListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchAdminTitles({
      search: query.search || undefined,
      publishStatus: query.publishStatus || undefined,
      kind: query.kind || undefined,
      page: query.page,
      pageSize: PAGE_SIZE,
    })
      .then((response) => {
        if (active) setData(response);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Не удалось загрузить тайтлы",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, reloadKey]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery({
      search: searchInput.trim(),
      publishStatus: statusInput,
      kind: kindInput,
      page: 1,
    });
  }

  function resetFilters() {
    setSearchInput("");
    setStatusInput("");
    setKindInput("");
    setQuery({ search: "", publishStatus: "", kind: "", page: 1 });
  }

  return (
    <>
      <section className={styles.hero} aria-labelledby="admin-titles-title">
        <div>
          <p className={styles.heroKicker}>Каталог / Администрирование</p>
          <h1 className={styles.heroTitle} id="admin-titles-title">
            Тайтлы <span>каталога</span>
          </h1>
        </div>

        <div className={styles.heroSide}>
          <p className={styles.heroLead}>
            Черновики, публикация, обложки, темы, жанры и редакционные
            вердикты. Публичные страницы видят только записи со статусом
            PUBLISHED.
          </p>
          <div className={styles.heroActions}>
            <Link href="/admin/titles/new" className={styles.primaryLink}>
              Новый тайтл
            </Link>
            <span className={styles.heroMeta}>
              {data ? `Найдено: ${data.meta.total}` : "Загружаем список…"}
            </span>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <form
          className={styles.filters}
          onSubmit={applyFilters}
          aria-label="Фильтры тайтлов"
        >
          <label className={cx(styles.field, styles.filterSearch)} htmlFor="admin-search">
            <span className={styles.label}>Поиск</span>
            <input
              id="admin-search"
              className={styles.input}
              type="search"
              value={searchInput}
              placeholder="Название, оригинал или slug"
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </label>

          <label className={styles.field} htmlFor="admin-publish-status">
            <span className={styles.label}>Публикация</span>
            <select
              id="admin-publish-status"
              className={styles.select}
              value={statusInput}
              onChange={(event) =>
                setStatusInput(event.target.value as PublishStatus | "")
              }
            >
              <option value="">Все статусы</option>
              {PUBLISH_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {PUBLISH_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field} htmlFor="admin-kind">
            <span className={styles.label}>Тип</span>
            <select
              id="admin-kind"
              className={styles.select}
              value={kindInput}
              onChange={(event) =>
                setKindInput(event.target.value as MediaKind | "")
              }
            >
              <option value="">Все типы</option>
              {MEDIA_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {MEDIA_KIND_LABELS[kind]}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.filterActions}>
            <button type="submit" className={styles.primaryButton}>
              Найти
            </button>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={resetFilters}
            >
              Сбросить
            </button>
          </div>
        </form>

        <section
          className={styles.listSection}
          aria-labelledby="admin-list-title"
          aria-busy={loading}
        >
          <div className={styles.listHead}>
            <h2 className={styles.listTitle} id="admin-list-title">
              Записи <span>{data?.meta.total ?? "—"}</span>
            </h2>
            <p className={styles.listNote}>
              Поиск и фильтры идут через админский API.
            </p>
          </div>

          {error ? (
            <div className={styles.errorNotice} role="alert">
              <span>{error}</span>
              <button
                type="button"
                className={styles.inlineButton}
                onClick={() => setReloadKey((value) => value + 1)}
              >
                Повторить
              </button>
            </div>
          ) : null}

          {loading && !data ? (
            <p className={styles.loadingState} role="status">
              Загружаем тайтлы…
            </p>
          ) : data && data.items.length === 0 ? (
            <p className={styles.emptyNote}>
              По этому запросу ничего не найдено. Сбросьте фильтры или создайте
              новый тайтл.
            </p>
          ) : data ? (
            <ul className={styles.titleList}>
              {data.items.map((item) => (
                <li key={item.id} className={styles.titleRow}>
                  <div className={styles.titleMain}>
                    <p className={styles.rowKicker}>
                      {MEDIA_KIND_LABELS[item.kind]} · {item.year} ·{" "}
                      {TITLE_FORMAT_LABELS[item.format]}
                    </p>
                    <h3 className={styles.rowTitle}>{item.title}</h3>
                    <p className={styles.rowMeta}>
                      {item.original} · /{item.slug}
                    </p>
                  </div>

                  <div className={styles.rowStatus}>
                    <span
                      className={cx(
                        styles.badge,
                        PUBLISH_BADGE_CLASS[item.publishStatus],
                      )}
                    >
                      {PUBLISH_STATUS_LABELS[item.publishStatus]}
                    </span>
                    <span className={styles.rowSecondary}>
                      Экспонат: {EXHIBIT_STATUS_LABELS[item.exhibitStatus]}
                    </span>
                    {item.onShelf ? (
                      <span className={styles.rowSecondary}>На полке</span>
                    ) : null}
                  </div>

                  <dl className={styles.rowNumbers}>
                    <div>
                      <dt>Оценка</dt>
                      <dd>
                        {item.reviewScore === null
                          ? "—"
                          : item.reviewScore.toString().replace(".", ",")}
                      </dd>
                    </div>
                    <div>
                      <dt>Эпизоды</dt>
                      <dd>{item.episodesCount}</dd>
                    </div>
                    <div>
                      <dt>Карточка</dt>
                      <dd>{formatDate(item.catalogUpdatedAt)}</dd>
                    </div>
                  </dl>

                  <div className={styles.rowActions}>
                    <Link
                      href={`/admin/titles/${item.id}`}
                      className={styles.textLink}
                    >
                      Редактировать
                    </Link>
                    {item.publishStatus === "PUBLISHED" ? (
                      <Link
                        href={`/title/${item.slug}`}
                        className={styles.rowOpenLink}
                      >
                        Открыть ↗
                      </Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}

          {data && data.meta.totalPages > 1 ? (
            <div className={styles.pagination}>
              <button
                type="button"
                className={styles.secondaryButton}
                disabled={query.page <= 1 || loading}
                onClick={() =>
                  setQuery((current) => ({
                    ...current,
                    page: Math.max(1, current.page - 1),
                  }))
                }
              >
                ← Назад
              </button>
              <span className={styles.paginationState}>
                Страница {data.meta.page} из {data.meta.totalPages}
              </span>
              <button
                type="button"
                className={styles.secondaryButton}
                disabled={query.page >= data.meta.totalPages || loading}
                onClick={() =>
                  setQuery((current) => ({
                    ...current,
                    page: current.page + 1,
                  }))
                }
              >
                Вперёд →
              </button>
            </div>
          ) : null}
        </section>
      </div>
    </>
  );
}

import Link from "next/link";

import type { CatalogFacets, PaginationMeta, TitleSummary } from "@/lib/api-types";
import {
  CATALOG_SORT_LABELS,
  buildCatalogHref,
  type CatalogQueryState,
} from "@/lib/catalog-query";
import { cx } from "@/lib/cx";
import {
  DISPLAY_MODES,
  DISPLAY_MODE_LABELS,
} from "@/lib/display-mode";
import { padNumber } from "@/lib/format";
import { CatalogCard } from "./CatalogCard";
import { CatalogFilters } from "./CatalogFilters";
import { CatalogHeader } from "./CatalogHeader";
import styles from "./CatalogView.module.scss";

type CatalogViewProps = {
  titles: readonly TitleSummary[];
  meta: PaginationMeta;
  facets: CatalogFacets;
  query: CatalogQueryState;
};

export function CatalogView({ titles, meta, facets, query }: CatalogViewProps) {
  const pageLabel =
    meta.totalPages > 1
      ? `Страница ${padNumber(meta.page)} / ${padNumber(meta.totalPages)}`
      : null;
  const resultsMeta = pageLabel
    ? `${CATALOG_SORT_LABELS[query.sort]} · ${pageLabel}`
    : CATALOG_SORT_LABELS[query.sort];

  return (
    <main className={styles.page}>
      <CatalogHeader />

      <section className={styles.hero} aria-labelledby="catalog-title">
        <p className={styles.heroKicker}>Указатель / Том I</p>
        <h1 className={styles.heroTitle} id="catalog-title">
          Каталог <span>историй</span>
        </h1>
        <div className={styles.heroFoot}>
          <p className={styles.heroLead}>
            Все истории в одном месте. Поиск идёт по названию,
            оригиналу, жанрам, тегам и студиям; фильтры помогают выбрать сезон,
            год, тип, статус, первоисточник и возрастной рейтинг, а сортировка —
            оценка читателей, популярность, алфавит, год и число серий.
          </p>
          <p className={styles.heroNote}>
            Том I
            <br />
            Личный указатель
          </p>
        </div>
      </section>

      <div className={styles.layout}>
        <CatalogFilters query={query} facets={facets} />

        <section
          className={styles.results}
          aria-labelledby="catalog-results-title"
        >
          <div className={styles.resultsBar}>
            <h2 className={styles.resultsTitle} id="catalog-results-title">
              Найдено <span>{padNumber(meta.total)}</span>
            </h2>
            <div className={styles.resultsSide}>
              <p className={styles.resultsMeta}>{resultsMeta}</p>
              <nav
                className={styles.viewSwitch}
                aria-label="Вид отображения каталога"
              >
                {DISPLAY_MODES.map((mode) => (
                  <Link
                    key={mode}
                    href={buildCatalogHref(query, { view: mode })}
                    className={cx(
                      styles.viewLink,
                      query.view === mode && styles.viewLinkActive,
                    )}
                    aria-current={query.view === mode ? "true" : undefined}
                  >
                    {DISPLAY_MODE_LABELS[mode]}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {titles.length > 0 ? (
            <ul
              className={cx(
                styles.grid,
                query.view === "compact" && styles.gridCompact,
                query.view === "list" && styles.gridList,
                query.view === "compact-list" && styles.gridCompactList,
              )}
              aria-label="Результаты каталога"
            >
              {titles.map((title) => (
                <li key={title.slug}>
                  <CatalogCard title={title} variant={query.view} />
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyKicker}>Пусто</p>
              <p className={styles.emptyTitle}>
                Под этот запрос ничего не нашлось
              </p>
              <p className={styles.emptyText}>
                Попробуйте другое название, снимите часть студий, жанров или
                тегов либо выберите другой сезон, год или статус.
              </p>
              <Link href="/catalog" className={styles.emptyLink}>
                Показать весь каталог
              </Link>
            </div>
          )}

          {meta.totalPages > 1 ? (
            <nav className={styles.pagination} aria-label="Страницы каталога">
              {meta.page > 1 ? (
                <Link
                  href={buildCatalogHref(query, { page: meta.page - 1 })}
                  className={styles.pageLink}
                >
                  ← Назад
                </Link>
              ) : (
                <span className={styles.pageDisabled}>← Назад</span>
              )}
              <span className={styles.pageInfo}>
                {padNumber(meta.page)} / {padNumber(meta.totalPages)}
              </span>
              {meta.page < meta.totalPages ? (
                <Link
                  href={buildCatalogHref(query, { page: meta.page + 1 })}
                  className={styles.pageLink}
                >
                  Вперёд →
                </Link>
              ) : (
                <span className={styles.pageDisabled}>Вперёд →</span>
              )}
            </nav>
          ) : null}
        </section>
      </div>

      <footer className={styles.footer}>
        <p className={styles.footerBrand}>
          EDELWEISS <span>Том I</span>
        </p>
        <p className={styles.footerNote}>
          Каталог собирается из данных API. Экспонат открывается там, где сцена
          уже готова.
        </p>
        <Link href="/" className={styles.footerLink}>
          На полку <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </main>
  );
}

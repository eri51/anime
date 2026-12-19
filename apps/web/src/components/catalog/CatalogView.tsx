import Link from "next/link";

import type { CatalogFacets, PaginationMeta, TitleSummary } from "@/lib/api-types";
import {
  CATALOG_SORT_LABELS,
  buildCatalogHref,
  type CatalogQueryState,
} from "@/lib/catalog-query";
import { cx } from "@/lib/cx";
import {
  CATALOG_DISPLAY_MODES,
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

type PageItem = number | "ellipsis";

function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  if (current <= 3) {
    return [1, 2, 3, 4, "ellipsis", total];
  }

  if (current >= total - 2) {
    return [1, "ellipsis", total - 3, total - 2, total - 1, total];
  }

  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total];
}

export function CatalogView({ titles, meta, facets, query }: CatalogViewProps) {
  const pageLabel =
    meta.totalPages > 1
      ? `Страница ${padNumber(meta.page)} / ${padNumber(meta.totalPages)}`
      : null;
  const resultsMeta = pageLabel
    ? `${CATALOG_SORT_LABELS[query.sort]} · ${pageLabel}`
    : CATALOG_SORT_LABELS[query.sort];
  const pageItems = getPageItems(meta.page, meta.totalPages);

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
                {CATALOG_DISPLAY_MODES.map((mode) => (
                  <Link
                    key={mode}
                    href={buildCatalogHref(query, { view: mode })}
                    scroll={false}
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
              <div className={styles.pageNumbers}>
                {pageItems.map((item, index) =>
                  item === "ellipsis" ? (
                    <span
                      key={`ellipsis-${index}`}
                      className={styles.pageEllipsis}
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ) : item === meta.page ? (
                    <span
                      key={item}
                      className={cx(styles.pageNumber, styles.pageNumberActive)}
                      aria-current="page"
                    >
                      {padNumber(item)}
                    </span>
                  ) : (
                    <Link
                      key={item}
                      href={buildCatalogHref(query, { page: item })}
                      className={styles.pageNumber}
                      aria-label={`Страница ${item}`}
                    >
                      {padNumber(item)}
                    </Link>
                  ),
                )}
              </div>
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
          На главную <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </main>
  );
}

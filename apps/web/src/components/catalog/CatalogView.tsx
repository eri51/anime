import Link from "next/link";

import type { PaginationMeta, TagFacet, TitleSummary } from "@/lib/api-types";
import {
  buildCatalogHref,
  type CatalogQueryState,
} from "@/lib/catalog-query";
import { padNumber } from "@/lib/format";
import { CatalogCard } from "./CatalogCard";
import { CatalogFilters } from "./CatalogFilters";
import { CatalogHeader } from "./CatalogHeader";
import styles from "./CatalogView.module.scss";

type CatalogViewProps = {
  titles: readonly TitleSummary[];
  meta: PaginationMeta;
  tags: readonly TagFacet[];
  query: CatalogQueryState;
};

export function CatalogView({ titles, meta, tags, query }: CatalogViewProps) {
  const resultsMeta =
    meta.totalPages > 1
      ? `Страница ${padNumber(meta.page)} / ${padNumber(meta.totalPages)}`
      : "Порядок полки";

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
            Все истории полки в одном месте: собранные экспонаты и те, что ещё
            в работе. Поиск идёт по названию, оригиналу и тегам.
          </p>
          <p className={styles.heroNote}>
            Том I
            <br />
            Личный указатель
          </p>
        </div>
      </section>

      <div className={styles.layout}>
        <CatalogFilters query={query} tags={tags} />

        <section
          className={styles.results}
          aria-labelledby="catalog-results-title"
        >
          <div className={styles.resultsBar}>
            <h2 className={styles.resultsTitle} id="catalog-results-title">
              Найдено <span>{padNumber(meta.total)}</span>
            </h2>
            <p className={styles.resultsMeta}>{resultsMeta}</p>
          </div>

          {titles.length > 0 ? (
            <ul className={styles.grid} aria-label="Результаты каталога">
              {titles.map((title) => (
                <li key={title.slug}>
                  <CatalogCard title={title} />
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
                Попробуйте другое название, снимите тег или выберите другой
                статус экспоната.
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
          Кадротека <span>Том I</span>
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

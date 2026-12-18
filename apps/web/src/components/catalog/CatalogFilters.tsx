import Link from "next/link";

import type { TagFacet } from "@/lib/api-types";
import {
  buildCatalogHref,
  type CatalogQueryState,
  type CatalogStatusFilter,
} from "@/lib/catalog-query";
import { cx } from "@/lib/cx";
import styles from "./CatalogView.module.scss";

type CatalogFiltersProps = {
  query: CatalogQueryState;
  tags: readonly TagFacet[];
};

const STATUS_OPTIONS: ReadonlyArray<{
  value: CatalogStatusFilter | null;
  label: string;
}> = [
  { value: null, label: "Все истории" },
  { value: "ready", label: "Экспонат собран" },
  { value: "in_progress", label: "В работе" },
];

export function CatalogFilters({ query, tags }: CatalogFiltersProps) {
  const hasFilters = Boolean(query.search || query.tag || query.status);

  return (
    <aside className={styles.filters} aria-label="Фильтры каталога">
      <h2 className={styles.filtersTitle}>Фильтры</h2>

      <form action="/catalog" method="get" className={styles.searchForm}>
        <label className={styles.filterLabel} htmlFor="catalog-search">
          Поиск
        </label>
        <div className={styles.searchRow}>
          <input
            id="catalog-search"
            name="search"
            type="search"
            className={styles.searchInput}
            defaultValue={query.search}
            placeholder="название или тег"
            enterKeyHint="search"
          />
          {query.tag ? (
            <input type="hidden" name="tag" value={query.tag} />
          ) : null}
          {query.status ? (
            <input type="hidden" name="status" value={query.status} />
          ) : null}
          <button type="submit" className={styles.searchButton}>
            Найти
          </button>
        </div>
      </form>

      <fieldset className={styles.filterGroup}>
        <legend className={styles.filterLabel}>Экспонат</legend>
        <ul className={styles.filterList}>
          {STATUS_OPTIONS.map((option) => {
            const active = query.status === option.value;
            const href = buildCatalogHref(query, {
              status: option.value,
              page: 1,
            });

            return (
              <li key={option.label}>
                <Link
                  href={href}
                  className={cx(
                    styles.filterLink,
                    active && styles.filterActive,
                  )}
                  aria-current={active ? "true" : undefined}
                >
                  {option.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </fieldset>

      <fieldset className={styles.filterGroup}>
        <legend className={styles.filterLabel}>Теги</legend>
        <ul className={styles.tagList}>
          <li>
            <Link
              href={buildCatalogHref(query, { tag: "", page: 1 })}
              className={cx(styles.tagLink, !query.tag && styles.tagActive)}
              aria-current={!query.tag ? "true" : undefined}
            >
              все
            </Link>
          </li>
          {tags.map((tag) => {
            const active = query.tag === tag.name;
            const href = buildCatalogHref(query, {
              tag: active ? "" : tag.name,
              page: 1,
            });

            return (
              <li key={tag.name}>
                <Link
                  href={href}
                  className={cx(
                    styles.tagLink,
                    active && styles.tagActive,
                  )}
                  aria-current={active ? "true" : undefined}
                >
                  {tag.name}
                  <span className={styles.tagCount}>{tag.count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {hasFilters ? (
        <Link href="/catalog" className={styles.resetLink}>
          Сбросить всё
        </Link>
      ) : null}
    </aside>
  );
}

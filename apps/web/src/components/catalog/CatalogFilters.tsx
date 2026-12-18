import Link from "next/link";

import type { CatalogFacets } from "@/lib/api-types";
import {
  CATALOG_SEASON_LABELS,
  CATALOG_SORT_LABELS,
  CATALOG_STATUS_LABELS,
  hasCatalogFilters,
  type CatalogQueryState,
} from "@/lib/catalog-query";
import { formatTitleFormat } from "@/lib/format";
import { CatalogFilterForm } from "./CatalogFilterForm";
import styles from "./CatalogView.module.scss";

type CatalogFiltersProps = {
  query: CatalogQueryState;
  facets: CatalogFacets;
};

export function CatalogFilters({ query, facets }: CatalogFiltersProps) {
  const hasFilters = hasCatalogFilters(query);

  return (
    <aside className={styles.filters} aria-label="Фильтры каталога">
      <h2 className={styles.filtersTitle}>Фильтры</h2>

      <CatalogFilterForm className={styles.filterForm}>
        <div className={styles.filterBlock}>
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
              placeholder="название или жанр"
              enterKeyHint="search"
            />
            <button type="submit" className={styles.searchButton}>
              Найти
            </button>
          </div>
        </div>

        <div className={styles.filterBlock}>
          <label className={styles.filterLabel} htmlFor="catalog-sort">
            Сортировка
          </label>
          <select
            id="catalog-sort"
            name="sort"
            className={styles.select}
            defaultValue={query.sort}
          >
            {Object.entries(CATALOG_SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.selectPair}>
          <div className={styles.filterBlock}>
            <label className={styles.filterLabel} htmlFor="catalog-season">
              Сезон
            </label>
            <select
              id="catalog-season"
              name="season"
              className={styles.select}
              defaultValue={query.season ?? ""}
            >
              <option value="">любой</option>
              {facets.seasons.map(({ season }) => (
                <option key={season} value={season}>
                  {CATALOG_SEASON_LABELS[season]}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterBlock}>
            <label className={styles.filterLabel} htmlFor="catalog-year">
              Год
            </label>
            <select
              id="catalog-year"
              name="year"
              className={styles.select}
              defaultValue={query.year ? String(query.year) : ""}
            >
              <option value="">любой</option>
              {facets.years.map(({ year }) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.selectPair}>
          <div className={styles.filterBlock}>
            <label className={styles.filterLabel} htmlFor="catalog-format">
              Тип
            </label>
            <select
              id="catalog-format"
              name="format"
              className={styles.select}
              defaultValue={query.format ?? ""}
            >
              <option value="">любой</option>
              {facets.formats.map(({ format }) => (
                <option key={format} value={format}>
                  {formatTitleFormat(format)}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterBlock}>
            <label className={styles.filterLabel} htmlFor="catalog-status">
              Экспонат
            </label>
            <select
              id="catalog-status"
              name="status"
              className={styles.select}
              defaultValue={query.status ?? ""}
            >
              <option value="">любой</option>
              {Object.entries(CATALOG_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <details
          className={styles.filterGroup}
          open={query.genres.length > 0}
        >
          <summary className={styles.filterLabel}>
            Жанры
            {query.genres.length > 0 ? (
              <span className={styles.filterCount}>
                {" "}
                · {query.genres.length}
              </span>
            ) : null}
          </summary>
          <div className={styles.checkList}>
            {facets.genres.map((genre) => (
              <label key={genre.name} className={styles.checkItem}>
                <input
                  type="checkbox"
                  name="genre"
                  value={genre.name}
                  aria-label={genre.name}
                  defaultChecked={query.genres.includes(genre.name)}
                />
                <span>{genre.name}</span>
                <span className={styles.checkCount} aria-hidden="true">
                  {genre.count}
                </span>
              </label>
            ))}
          </div>
        </details>

        <details className={styles.filterGroup} open={query.tags.length > 0}>
          <summary className={styles.filterLabel}>
            Теги
            {query.tags.length > 0 ? (
              <span className={styles.filterCount}>
                {" "}
                · {query.tags.length}
              </span>
            ) : null}
          </summary>
          <div className={styles.checkList}>
            {facets.tags.map((tag) => (
              <label key={tag.name} className={styles.checkItem}>
                <input
                  type="checkbox"
                  name="tag"
                  value={tag.name}
                  aria-label={tag.name}
                  defaultChecked={query.tags.includes(tag.name)}
                />
                <span>{tag.name}</span>
                <span className={styles.checkCount} aria-hidden="true">
                  {tag.count}
                </span>
              </label>
            ))}
          </div>
        </details>

        <p className={styles.filterHint}>
          Внутри жанров и тегов подходит любой выбранный. Остальные условия
          сужают выборку.
        </p>

        <div className={styles.filterActions}>
          <button type="submit" className={styles.applyButton}>
            Применить
          </button>
          {hasFilters ? (
            <Link href="/catalog" className={styles.resetLink}>
              Сбросить всё
            </Link>
          ) : null}
        </div>
      </CatalogFilterForm>
    </aside>
  );
}

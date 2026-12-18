import Link from "next/link";

import { Select } from "@/components/kit/Select";
import type { CatalogFacets } from "@/lib/api-types";
import {
  CATALOG_AGE_RATING_LABELS,
  CATALOG_AIRING_STATUS_LABELS,
  CATALOG_SEASON_LABELS,
  CATALOG_SORT_LABELS,
  CATALOG_SOURCE_LABELS,
  CATALOG_STATUS_LABELS,
  buildCatalogHref,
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

type FilterOption = {
  value: string;
  label: string;
};

type FilterSelectProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  options: readonly FilterOption[];
};

function FilterSelect({
  id,
  name,
  label,
  value,
  options,
}: FilterSelectProps) {
  return (
    <Select
      id={id}
      name={name}
      label={label}
      labelClassName={styles.filterLabel}
      className={styles.filterBlock}
      options={options}
      defaultValue={value}
    />
  );
}

type FacetChecksProps = {
  name: string;
  title: string;
  selected: readonly string[];
  items: readonly { name: string; count: number }[];
};

function FacetChecks({ name, title, selected, items }: FacetChecksProps) {
  return (
    <details className={styles.filterGroup} open={selected.length > 0}>
      <summary className={styles.filterLabel}>
        {title}
        {selected.length > 0 ? (
          <span className={styles.filterCount}> · {selected.length}</span>
        ) : null}
      </summary>
      <div className={styles.checkList}>
        {items.map((item) => (
          <label key={item.name} className={styles.checkItem}>
            <input
              type="checkbox"
              name={name}
              value={item.name}
              aria-label={item.name}
              defaultChecked={selected.includes(item.name)}
            />
            <span>{item.name}</span>
            <span className={styles.checkCount} aria-hidden="true">
              {item.count}
            </span>
          </label>
        ))}
      </div>
    </details>
  );
}

export function CatalogFilters({ query, facets }: CatalogFiltersProps) {
  const hasFilters = hasCatalogFilters(query);
  const emptyOption: FilterOption = { value: "", label: "любой" };

  const sortOptions = Object.entries(CATALOG_SORT_LABELS).map(
    ([value, label]) => ({ value, label }),
  );
  const statusOptions = Object.entries(CATALOG_STATUS_LABELS).map(
    ([value, label]) => ({ value, label }),
  );

  return (
    <aside className={styles.filters} aria-label="Фильтры каталога">
      <h2 className={styles.filtersTitle}>Фильтры</h2>

      <CatalogFilterForm className={styles.filterForm}>
        {query.view !== "cards" ? (
          <input type="hidden" name="view" value={query.view} />
        ) : null}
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
              placeholder="поиск по каталогу"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            <button type="submit" className={styles.searchButton}>
              Найти
            </button>
          </div>
        </div>

        <FilterSelect
          id="catalog-sort"
          name="sort"
          label="Сортировка"
          value={query.sort}
          options={sortOptions}
        />

        <div className={styles.selectPair}>
          <FilterSelect
            id="catalog-season"
            name="season"
            label="Сезон"
            value={query.season ?? ""}
            options={[
              emptyOption,
              ...facets.seasons.map(({ season }) => ({
                value: season,
                label: CATALOG_SEASON_LABELS[season],
              })),
            ]}
          />
          <FilterSelect
            id="catalog-year"
            name="year"
            label="Год"
            value={query.year ? String(query.year) : ""}
            options={[
              emptyOption,
              ...facets.years.map(({ year }) => ({
                value: String(year),
                label: String(year),
              })),
            ]}
          />
        </div>

        <div className={styles.selectPair}>
          <FilterSelect
            id="catalog-format"
            name="format"
            label="Тип"
            value={query.format ?? ""}
            options={[
              emptyOption,
              ...facets.formats.map(({ format }) => ({
                value: format,
                label: formatTitleFormat(format),
              })),
            ]}
          />
          <FilterSelect
            id="catalog-status"
            name="status"
            label="Экспонат"
            value={query.status ?? ""}
            options={[emptyOption, ...statusOptions]}
          />
        </div>

        <div className={styles.selectPair}>
          <FilterSelect
            id="catalog-airing-status"
            name="airingStatus"
            label="Статус"
            value={query.airingStatus ?? ""}
            options={[
              emptyOption,
              ...facets.airingStatuses.map(({ airingStatus }) => ({
                value: airingStatus,
                label: CATALOG_AIRING_STATUS_LABELS[airingStatus],
              })),
            ]}
          />
          <FilterSelect
            id="catalog-age-rating"
            name="ageRating"
            label="Возрастной рейтинг"
            value={query.ageRating ?? ""}
            options={[
              emptyOption,
              ...facets.ageRatings.map(({ ageRating }) => ({
                value: ageRating,
                label: CATALOG_AGE_RATING_LABELS[ageRating],
              })),
            ]}
          />
        </div>

        <FilterSelect
          id="catalog-source"
          name="source"
          label="Первоисточник"
          value={query.source ?? ""}
          options={[
            emptyOption,
            ...facets.sources.map(({ source }) => ({
              value: source,
              label: CATALOG_SOURCE_LABELS[source],
            })),
          ]}
        />

        <FacetChecks
          name="studio"
          title="Студии"
          selected={query.studios}
          items={facets.studios}
        />
        <FacetChecks
          name="genre"
          title="Жанры"
          selected={query.genres}
          items={facets.genres}
        />
        <FacetChecks
          name="tag"
          title="Теги"
          selected={query.tags}
          items={facets.tags}
        />

        <p className={styles.filterHint}>
          Внутри студий, жанров и тегов подходит любой выбранный. Остальные
          условия сужают выборку.
        </p>

        <div className={styles.filterActions}>
          <button type="submit" className={styles.applyButton}>
            Применить
          </button>
          {hasFilters ? (
            <Link
              href={buildCatalogHref(query, {
                search: "",
                genres: [],
                tags: [],
                studios: [],
                status: null,
                season: null,
                year: null,
                format: null,
                airingStatus: null,
                source: null,
                ageRating: null,
                sort: "popularity",
                page: 1,
              })}
              className={styles.resetLink}
            >
              Сбросить всё
            </Link>
          ) : null}
        </div>
      </CatalogFilterForm>
    </aside>
  );
}

import Link from "next/link";

import { CoverArt } from "@/components/media/CoverArt";
import type { TitleSummary } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import type { DisplayMode } from "@/lib/display-mode";
import {
  formatScore,
  formatTitleFormat,
  isExhibitReady,
} from "@/lib/format";
import { formatRatingsCount } from "@/lib/rating-metrics";
import styles from "./CatalogView.module.scss";

type CatalogCardProps = {
  title: TitleSummary;
  variant?: DisplayMode;
};

export function CatalogCard({ title, variant = "cards" }: CatalogCardProps) {
  const ready = isExhibitReady(title.exhibitStatus);
  const readerRating = title.readerRating;
  const hasRating = readerRating.average !== null && readerRating.count > 0;

  return (
    <Link
      href={`/title/${title.slug}`}
      className={cx(
        styles.card,
        styles.cardLink,
        variant === "compact" && styles.cardCompact,
        variant === "list" && styles.cardList,
        variant === "compact-list" && styles.cardCompactList,
      )}
      aria-label={`Открыть страницу «${title.title}»`}
    >
      <div className={styles.cover}>
        <CoverArt title={title} />
      </div>

      <div className={styles.cardBody}>
        <div className={styles.cardMeta}>
          <span>
            {formatTitleFormat(title.format)} · {title.year}
          </span>
        </div>

        <h3 className={styles.cardTitle}>{title.title}</h3>
        <p className={styles.cardOriginal}>{title.original}</p>

        <div className={styles.cardScore}>
          <span>
            {hasRating ? formatScore(readerRating.average!) : "—"}
          </span>
          {hasRating ? <small>/ 10</small> : null}
        </div>
        <p className={styles.cardRatingCount}>
          {readerRating.count > 0
            ? formatRatingsCount(readerRating.count)
            : "оценок пока нет"}
        </p>

        <p className={styles.cardLogline}>{title.logline}</p>

        <ul className={styles.cardTags} aria-label="Теги">
          {title.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>

        <div className={styles.cardFooter}>
          <span
            className={cx(
              styles.cardStatus,
              ready ? styles.cardStatusReady : styles.cardStatusSoon,
            )}
          >
            {ready ? "экспонат собран" : "в работе"}
          </span>
          <span className={styles.cardOpen}>
            открыть <span aria-hidden="true">↗</span>
          </span>
        </div>
      </div>
    </Link>
  );
}

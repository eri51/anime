import Link from "next/link";
import type { ReactNode } from "react";

import { CoverArt } from "@/components/media/CoverArt";
import type { LibraryEntry } from "@/lib/api-types";
import { formatTitleEpisodes } from "@/lib/episodes";
import { cx } from "@/lib/cx";
import type { DisplayMode } from "@/lib/display-mode";
import {
  formatDate,
  formatScore,
  formatTitleFormat,
  isExhibitReady,
} from "@/lib/format";
import {
  libraryProgressUnit,
  libraryStatusLabel,
} from "@/lib/library";
import { ratingMetricLabel } from "@/lib/rating-metrics";
import styles from "./CollectionView.module.scss";

type CollectionCardProps = {
  entry: LibraryEntry;
  ratingLabel?: string;
  variant?: DisplayMode;
  dragHandle?: ReactNode;
  progressEditor?: ReactNode;
};

export function CollectionCard({
  entry,
  ratingLabel = "Моя оценка",
  variant = "cards",
  dragHandle,
  progressEditor,
}: CollectionCardProps) {
  const title = entry.title;
  const ready = isExhibitReady(title.exhibitStatus);
  const progress =
    entry.progress === null
      ? null
      : title.episodesCount > 0
        ? `${entry.progress} / ${title.episodesCount} ${libraryProgressUnit(title.kind)}`
        : `${entry.progress} / ?`;
  const episodesLabel = progress ?? formatTitleEpisodes(title);

  if (variant === "list") {
    return (
      <article className={cx(styles.card, styles.cardList)}>
        <div className={styles.listRow}>
          {dragHandle ? (
            <span className={styles.listDrag}>{dragHandle}</span>
          ) : null}
          <h3 className={cx(styles.cardTitle, styles.listTitle)}>
            <Link href={`/title/${title.slug}`} className={styles.cardTitleLink}>
              {title.title}
            </Link>
          </h3>
          {progressEditor ? (
            <div className={styles.listEpisodesEditor}>{progressEditor}</div>
          ) : (
            <span className={styles.listEpisodes}>{episodesLabel}</span>
          )}
          {entry.rating ? (
            <span
              className={styles.listScore}
              aria-label={`${ratingLabel}: ${formatScore(entry.rating.overall)} из 10`}
            >
              <strong>{formatScore(entry.rating.overall)}</strong>
              <span>/ 10</span>
            </span>
          ) : (
            <span
              className={styles.listScoreEmpty}
              aria-label={`${ratingLabel}: нет оценки`}
            >
              —
            </span>
          )}
        </div>
      </article>
    );
  }

  return (
    <article
      className={cx(
        styles.card,
        variant === "compact" && styles.cardCompact,
      )}
    >
      <div className={styles.cardCover}>
        <CoverArt title={title} />
      </div>

      <div className={styles.cardBody}>
        <div className={styles.cardTop}>
          <span>
            {formatTitleFormat(title.format)} · {title.year}
          </span>
          {dragHandle ? (
            <span className={styles.dragSlot}>{dragHandle}</span>
          ) : null}
        </div>

        <h3 className={styles.cardTitle}>
          <Link href={`/title/${title.slug}`} className={styles.cardTitleLink}>
            {title.title}
          </Link>
        </h3>
        <p className={styles.cardOriginal}>{title.original}</p>

        <div className={styles.cardPersonal}>
          {entry.rating ? (
            <>
              <div className={styles.personalHead}>
                <span className={styles.personalKicker}>{ratingLabel}</span>
                <span className={styles.personalScore}>
                  <strong>{formatScore(entry.rating.overall)}</strong>
                  <span>/ 10</span>
                </span>
              </div>
              <dl className={styles.personalMetrics}>
                {entry.rating.metrics.map((metric) => (
                  <div className={styles.personalMetric} key={metric.metric}>
                    <dt>{ratingMetricLabel(metric.metric)}</dt>
                    <dd>{metric.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className={styles.noRating}>
              Личная оценка ещё не выставлена.
            </p>
          )}
        </div>

        <div className={styles.cardMeta}>
          <span className={styles.statusPill}>
            {libraryStatusLabel(entry.status, title.kind)}
          </span>
          <span>добавлено {formatDate(entry.createdAt.slice(0, 10))}</span>
          {!progressEditor && progress ? <span>{progress}</span> : null}
          {entry.startedAt ? (
            <span>начато {formatDate(entry.startedAt)}</span>
          ) : null}
          {entry.finishedAt ? (
            <span>завершено {formatDate(entry.finishedAt)}</span>
          ) : null}
        </div>

        {progressEditor ? (
          <div className={styles.progressSlot}>{progressEditor}</div>
        ) : null}

        {ready ? (
          <Link
            href={`/exhibit/${title.slug}`}
            className={styles.cardLink}
            aria-label={`Открыть экспонат «${title.title}»`}
          >
            Открыть экспонат <span aria-hidden="true">↗</span>
          </Link>
        ) : null}
      </div>
    </article>
  );
}

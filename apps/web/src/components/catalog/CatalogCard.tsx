import Link from "next/link";

import { CoverArt } from "@/components/media/CoverArt";
import type { TitleSummary } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import {
  formatScore,
  formatTitleFormat,
  isExhibitReady,
  padNumber,
} from "@/lib/format";
import styles from "./CatalogView.module.scss";

type CatalogCardProps = {
  title: TitleSummary;
};

export function CatalogCard({ title }: CatalogCardProps) {
  const ready = isExhibitReady(title.exhibitStatus);
  const content = (
    <>
      <div className={styles.cover}>
        <CoverArt title={title} />
      </div>

      <div className={styles.cardBody}>
        <div className={styles.cardMeta}>
          <span>№ {padNumber(title.order)}</span>
          <span>
            {formatTitleFormat(title.format)} · {title.year}
          </span>
        </div>

        <h3 className={styles.cardTitle}>{title.title}</h3>
        <p className={styles.cardOriginal}>{title.original}</p>

        <div className={styles.cardScore}>
          <span>{formatScore(title.editorialReview.score)}</span>
          <small>/ 10</small>
        </div>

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
          {ready ? (
            <span className={styles.cardOpen}>
              открыть <span aria-hidden="true">↗</span>
            </span>
          ) : null}
        </div>
      </div>
    </>
  );

  if (!ready) {
    return <article className={styles.card}>{content}</article>;
  }

  return (
    <Link
      href={`/title/${title.slug}`}
      className={cx(styles.card, styles.cardLink)}
      aria-label={`Открыть экспонат «${title.title}»`}
    >
      {content}
    </Link>
  );
}

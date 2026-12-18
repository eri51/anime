"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import type { TitleSummary as Title } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import { formatScore, formatTitleFormat, isExhibitReady, padNumber } from "@/lib/format";
import { EASE_OUT } from "@/lib/motion";
import styles from "./HomeView.module.scss";

type TitleShelfInfoProps = {
  title: Title;
  index: number;
  total: number;
};

export function TitleShelfInfo({ title, index, total }: TitleShelfInfoProps) {
  const reduced = useReducedMotion();
  const transition = reduced
    ? { duration: 0 }
    : { duration: 0.32, ease: EASE_OUT };

  return (
    <aside className={styles.info}>
      <div className={styles.infoMeta}>
        <span className={styles.infoIndex}>
          Тайтл {padNumber(index + 1)} / {padNumber(total)}
        </span>
        <span
          className={cx(
            styles.status,
            isExhibitReady(title.exhibitStatus) ? styles.statusReady : styles.statusSoon,
          )}
        >
          {isExhibitReady(title.exhibitStatus) ? "экспонат собран" : "в работе"}
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={title.slug}
          className={styles.infoBody}
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={transition}
        >
          <p className={styles.infoOriginal}>
            {title.original} · {title.year}
          </p>
          <h3 className={styles.infoTitle}>{title.title}</h3>

          <div className={styles.rating}>
            <span className={styles.ratingValue}>
              {formatScore(title.editorialReview.score)}
            </span>
            <span className={styles.ratingDenom}>/ 10</span>
            <span className={styles.ratingLabel}>личная оценка</span>
          </div>
          <div className={styles.ratingBar} aria-hidden="true">
            <motion.span
              className={styles.ratingBarFill}
              initial={{ width: reduced ? undefined : "0%" }}
              animate={{ width: `${title.editorialReview.score * 10}%` }}
              transition={{ duration: reduced ? 0 : 0.7, ease: EASE_OUT }}
            />
          </div>

          <p className={styles.infoLogline}>{title.logline}</p>

          <ul className={styles.tags} aria-label="Теги">
            {title.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>

          <div className={styles.ctaRow}>
            {isExhibitReady(title.exhibitStatus) ? (
              <Link href={`/exhibit/${title.slug}`} className={styles.cta}>
                Открыть экспонат
                <span aria-hidden="true">↗</span>
              </Link>
            ) : (
              <span className={styles.ctaDisabled}>Экспонат в работе</span>
            )}
            <span className={styles.infoFormat}>
              {formatTitleFormat(title.format)} · {title.episodes}
            </span>
          </div>
        </motion.div>
      </AnimatePresence>
    </aside>
  );
}

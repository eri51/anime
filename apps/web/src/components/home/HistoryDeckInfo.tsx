"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import type { LibraryEntry } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import { formatTitleEpisodes } from "@/lib/episodes";
import {
  formatDate,
  formatTitleFormat,
  padNumber,
} from "@/lib/format";
import {
  libraryProgressUnit,
  libraryStatusLabel,
} from "@/lib/library";
import { EASE_OUT } from "@/lib/motion";
import styles from "./HomeView.module.scss";

type HistoryDeckInfoProps = {
  entry: LibraryEntry;
  index: number;
  total: number;
};

export function HistoryDeckInfo({
  entry,
  index,
  total,
}: HistoryDeckInfoProps) {
  const reduced = useReducedMotion();
  const transition = reduced
    ? { duration: 0 }
    : { duration: 0.32, ease: EASE_OUT };
  const title = entry.title;
  const episodesCount = title.episodesCount;
  const progress =
    entry.progress ??
    (entry.status === "COMPLETED" && episodesCount > 0 ? episodesCount : null);
  const progressPercent =
    episodesCount > 0 && progress !== null
      ? Math.max(0, Math.min(100, (progress / episodesCount) * 100))
      : entry.status === "COMPLETED"
        ? 100
        : 0;
  const progressValue = progress === null ? "—" : String(progress);
  const totalLabel = episodesCount > 0 ? String(episodesCount) : "?";
  const statusActive =
    entry.status === "IN_PROGRESS" || entry.status === "COMPLETED";

  return (
    <aside className={styles.info}>
      <div className={styles.infoMeta}>
        <span className={styles.infoIndex}>
          Запись {padNumber(index + 1)} / {padNumber(total)}
        </span>
        <span
          className={cx(styles.status, statusActive && styles.statusActive)}
        >
          {libraryStatusLabel(entry.status, title.kind)}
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

          <div
            className={styles.progress}
            aria-label={`Прогресс: ${progressValue} из ${totalLabel}`}
          >
            <span className={styles.progressValue}>{progressValue}</span>
            {episodesCount > 0 || progress !== null ? (
              <span className={styles.progressDenom}>/ {totalLabel}</span>
            ) : null}
            <span className={styles.progressLabel}>
              {libraryProgressUnit(title.kind)}
            </span>
          </div>
          <div className={styles.progressBar} aria-hidden="true">
            <motion.span
              className={styles.progressBarFill}
              initial={{ width: reduced ? undefined : "0%" }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: reduced ? 0 : 0.7, ease: EASE_OUT }}
            />
          </div>

          <p className={styles.activityAt}>
            обновлено {formatDate(entry.updatedAt.slice(0, 10))}
          </p>

          <p className={styles.infoLogline}>{title.logline}</p>

          <ul className={styles.tags} aria-label="Теги">
            {title.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>

          <div className={styles.ctaRow}>
            <Link
              href={`/title/${title.slug}`}
              className={styles.cta}
              aria-label={`Открыть страницу «${title.title}»`}
            >
              Открыть страницу
              <span aria-hidden="true">↗</span>
            </Link>
            <span className={styles.infoFormat}>
              {formatTitleFormat(title.format)} · {formatTitleEpisodes(title)}
            </span>
          </div>
        </motion.div>
      </AnimatePresence>
    </aside>
  );
}

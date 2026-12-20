"use client";

import { motion, useReducedMotion } from "motion/react";

import type { TitleDetail as Title } from "@/lib/api-types";
import { formatTitleEpisodes } from "@/lib/episodes";
import { formatScore, formatTitleFormat, padNumber } from "@/lib/format";
import { EASE_OUT } from "@/lib/motion";
import styles from "./eva.module.scss";

type EvaHeroProps = {
  title: Title;
  exhibitIndex: number;
};

export function EvaHero({ title, exhibitIndex }: EvaHeroProps) {
  const reduced = useReducedMotion();

  return (
    <section className={styles.hero} aria-labelledby="eva-title">
      <div className={styles.heroBg} aria-hidden="true">
        <div className={styles.heroSun} />
        <div className={styles.heroGrid} />
        <div className={styles.heroFade} />
      </div>

      <motion.div
        className={styles.heroFieldWrap}
        initial={reduced ? false : { scale: 0.92, rotate: -7 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: reduced ? 0 : 1.7, ease: EASE_OUT }}
        aria-hidden="true"
      >
        <div className={styles.heroField}>
          <span className={styles.fieldTicks} />
          <span className={styles.fieldRings} />
          <span className={styles.fieldInner} />
          <span className={styles.fieldGlyph}>01</span>
        </div>
      </motion.div>

      <p className={styles.heroVertical} aria-hidden="true">
        TOKYO-3 / 2015 / PATTERN BLUE
      </p>

      <div className={styles.heroContent}>
        <div className={styles.heroTop}>
          <motion.div
            className={styles.heroKicker}
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}
          >
            <span>Экспонат {padNumber(exhibitIndex)}</span>
            <span>{title.year}</span>
            <span>{formatTitleFormat(title.format)}</span>
            <span>{formatTitleEpisodes(title)}</span>
          </motion.div>

          <a href="#personal-panel" className={styles.heroScroll}>
            <span aria-hidden="true">↓</span> далее: коллекция
          </a>
        </div>

        <div className={styles.heroBottom}>
          <div className={styles.heroTitleBlock}>
            <motion.p
              className={styles.heroOriginal}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.2 }}
            >
              Neon Genesis Evangelion · {title.romaji}
            </motion.p>

            <h1 className={styles.heroTitle} id="eva-title">
              <span className={styles.heroTitleClip}>
                <motion.span
                  className={styles.heroTitleLine}
                  initial={reduced ? false : { y: "108%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, ease: EASE_OUT, delay: 0.25 }}
                >
                  ЕВАНГЕЛИОН
                </motion.span>
              </span>
            </h1>

            <motion.p
              className={styles.heroLead}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.45 }}
            >
              {title.logline}
            </motion.p>
          </div>

          <motion.dl
            className={styles.heroFacts}
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.55 }}
          >
            <div>
              <dt>Оценка читателей</dt>
              <dd>
                {title.readerRating.average !== null
                  ? formatScore(title.readerRating.average)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt>Год</dt>
              <dd>{title.year}</dd>
            </div>
            <div>
              <dt>Формат</dt>
              <dd>{formatTitleFormat(title.format)}</dd>
            </div>
            <div>
              <dt>Эпизоды</dt>
              <dd>{title.episodesCount > 0 ? title.episodesCount : "?"}</dd>
            </div>
          </motion.dl>
        </div>
      </div>
    </section>
  );
}

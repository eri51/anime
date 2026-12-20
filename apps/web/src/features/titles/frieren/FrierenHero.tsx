"use client";

import { motion, useReducedMotion } from "motion/react";

import type { TitleDetail as Title } from "@/lib/api-types";
import { formatTitleEpisodes } from "@/lib/episodes";
import { formatTitleFormat, padNumber } from "@/lib/format";
import { EASE_OUT } from "@/lib/motion";
import styles from "./frieren.module.scss";

type FrierenHeroProps = {
  title: Title;
  exhibitIndex: number;
};

const DUST = [
  { left: "12%", top: "34%", size: 4, delay: -2, duration: 12 },
  { left: "21%", top: "48%", size: 2.6, delay: -7, duration: 15 },
  { left: "32%", top: "26%", size: 3.2, delay: -4, duration: 13 },
  { left: "45%", top: "42%", size: 2.2, delay: -9, duration: 16 },
  { left: "56%", top: "22%", size: 3.6, delay: -5, duration: 14 },
  { left: "67%", top: "36%", size: 2.8, delay: -11, duration: 17 },
  { left: "76%", top: "20%", size: 4.2, delay: -3, duration: 13 },
  { left: "86%", top: "40%", size: 2.4, delay: -8, duration: 15 },
  { left: "39%", top: "56%", size: 2, delay: -6, duration: 18 },
  { left: "62%", top: "52%", size: 2.2, delay: -10, duration: 19 },
];

export function FrierenHero({ title, exhibitIndex }: FrierenHeroProps) {
  const reduced = useReducedMotion();

  return (
    <section className={styles.hero} aria-labelledby="frieren-title">
      <div className={styles.heroGlow} aria-hidden="true" />
      <div className={styles.heroGhost} aria-hidden="true">
        100
      </div>

      <div className={styles.heroDust} aria-hidden="true">
        {DUST.map((particle, index) => (
          <span
            key={index}
            className={styles.dust}
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
            }}
          />
        ))}
      </div>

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
            далее: коллекция <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div className={styles.heroMain}>
          <motion.p
            className={styles.heroOriginal}
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.2 }}
          >
            {title.original} · {title.romaji}
          </motion.p>

          <h1 className={styles.heroTitle} id="frieren-title">
            <span className={styles.heroTitleClip}>
              <motion.span
                className={styles.heroTitleLine}
                initial={reduced ? false : { y: "108%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, ease: EASE_OUT, delay: 0.25 }}
              >
                {title.title}
              </motion.span>
            </span>
          </h1>

          <motion.p
            className={styles.heroSubtitle}
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.42 }}
          >
            провожающая в последний путь
          </motion.p>

          <motion.p
            className={styles.heroLead}
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.52 }}
          >
            {title.logline}
          </motion.p>
        </div>

        <div className={styles.heroFoot} aria-hidden="true">
          <span>Личный экспонат</span>
          <span>
            {title.romaji} · {title.year}
          </span>
        </div>
      </div>
    </section>
  );
}

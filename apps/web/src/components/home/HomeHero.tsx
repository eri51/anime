"use client";

import { motion, useReducedMotion } from "motion/react";

import { Reveal } from "@/components/kit/Reveal";
import { cx } from "@/lib/cx";
import { padNumber, pluralizeRu } from "@/lib/format";
import { EASE_OUT } from "@/lib/motion";
import styles from "./HomeView.module.scss";

type HomeHeroProps = {
  titleCount: number;
  exhibitCount: number;
  averageScore: string;
};

export function HomeHero({
  titleCount,
  exhibitCount,
  averageScore,
}: HomeHeroProps) {
  const reduced = useReducedMotion();

  return (
    <section className={styles.hero}>
      <div className={styles.heroGrid} aria-hidden="true" />

      <div className={styles.heroTop}>
        <p className={styles.kicker}>
          <span className={styles.kickerLine} aria-hidden="true" />
          {titleCount}{" "}
          {pluralizeRu(titleCount, "история", "истории", "историй")}
        </p>
      </div>

      <h1 className={styles.masthead} aria-label="EDELWEISS">
        <span className={styles.mastheadClip}>
          <motion.span
            className={styles.mastheadWord}
            initial={reduced ? false : { y: "112%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.95, ease: EASE_OUT }}
          >
            EDEL
          </motion.span>
        </span>
        <span className={cx(styles.mastheadClip, styles.mastheadOutline)}>
          <motion.span
            className={styles.mastheadWord}
            initial={reduced ? false : { y: "112%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.95, ease: EASE_OUT, delay: 0.08 }}
          >
            WEISS
          </motion.span>
        </span>
      </h1>

      <div className={styles.heroRow}>
        <Reveal className={styles.leadWrap} delay={0.12}>
          <p className={styles.heroLead}>
            Смотрю. Записываю. Пересматриваю.
            <span>
              Не каталог, а альбом впечатлений: у каждой истории — своя
              страница, а у избранных — собственный экспонат.
            </span>
          </p>
        </Reveal>

        <dl className={styles.stats}>
          <div>
            <dt>Тайтлов</dt>
            <dd>{padNumber(titleCount)}</dd>
          </div>
          <div>
            <dt>Экспонатов</dt>
            <dd>{padNumber(exhibitCount)}</dd>
          </div>
          <div>
            <dt>Средний балл</dt>
            <dd>{averageScore}</dd>
          </div>
        </dl>
      </div>

      <p className={styles.heroScroll} aria-hidden="true">
        <span>↓</span> листай альбом
      </p>
    </section>
  );
}

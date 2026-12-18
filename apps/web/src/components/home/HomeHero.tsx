"use client";

import { motion, useReducedMotion } from "motion/react";

import { Reveal } from "@/components/kit/Reveal";
import { HOME_SEAL_TEXT } from "@/content/home";
import { cx } from "@/lib/cx";
import { padNumber, pluralizeRu } from "@/lib/format";
import { EASE_OUT } from "@/lib/motion";
import styles from "./HomeView.module.scss";

type HomeHeroProps = {
  titleCount: number;
  exhibitCount: number;
  averageScore: string;
};

function HomeSeal() {
  return (
    <div className={styles.seal} aria-hidden="true">
      {Array.from(HOME_SEAL_TEXT).map((char, index) => (
        <span
          key={`${index}-${char}`}
          className={styles.sealChar}
          style={{
            transform: `rotate(${(360 / HOME_SEAL_TEXT.length) * index}deg)`,
          }}
        >
          <span>{char === " " ? "\u00a0" : char}</span>
        </span>
      ))}
      <span className={styles.sealStar}>✳</span>
    </div>
  );
}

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
        <HomeSeal />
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

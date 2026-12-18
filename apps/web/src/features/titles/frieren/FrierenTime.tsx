"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { Reveal } from "@/components/kit/Reveal";
import { SectionLabel } from "@/components/kit/SectionLabel";
import { cx } from "@/lib/cx";
import { padNumber } from "@/lib/format";
import { EASE_OUT } from "@/lib/motion";
import styles from "./frieren.module.scss";

type TimeTone = "morning" | "dusk" | "night";

type TimeStage = {
  years: number;
  label: string;
  caption: string;
  tone: TimeTone;
};

const TIME_STAGES: TimeStage[] = [
  {
    years: 10,
    label: "10 лет",
    tone: "morning",
    caption:
      "Ферн стала сильнее. Штарк всё ещё громко ест. Фрирен впервые замечает, что привыкла к их шагам.",
  },
  {
    years: 50,
    label: "50 лет",
    tone: "dusk",
    caption:
      "Города изменились, старые друзья постарели. Она всё ещё помнит, какой чай любил Химмель.",
  },
  {
    years: 100,
    label: "100 лет",
    tone: "night",
    caption:
      "Для неё век — короткая прогулка. Для людей — вся жизнь. Она идёт дальше и учится не забывать.",
  },
];

export function FrierenTime() {
  const reduced = useReducedMotion();
  const [timeIndex, setTimeIndex] = useState(0);
  const activeStage = TIME_STAGES[timeIndex] ?? TIME_STAGES[0];
  const stageTransition = reduced
    ? { duration: 0 }
    : { duration: 0.4, ease: EASE_OUT };

  return (
    <section className={styles.time} aria-labelledby="time-title">
      <div className={styles.timeInner}>
        <Reveal>
          <SectionLabel
            number="03"
            label="Время"
            meta="10 · 50 · 100"
            onDark
          />
        </Reveal>

        <div className={styles.timeHead}>
          <Reveal>
            <h2 className={styles.timeTitle} id="time-title">
              Время здесь идёт <span>по-другому</span>
            </h2>
          </Reveal>

          <Reveal className={styles.timeAside} delay={0.06}>
            <p>
              Для Фрирен десять лет — почти вчера. Для Ферн и Штарка — целая
              жизнь. Перемотай время и посмотри, что меняется.
            </p>
            <div
              className={styles.timeButtons}
              role="group"
              aria-label="Сколько лет прошло"
            >
              {TIME_STAGES.map((stage, index) => (
                <button
                  key={stage.years}
                  type="button"
                  className={cx(
                    styles.timeButton,
                    index === timeIndex && styles.timeButtonActive,
                  )}
                  onClick={() => setTimeIndex(index)}
                  aria-pressed={index === timeIndex}
                >
                  {stage.label}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <div className={styles.timePanel}>
            {TIME_STAGES.map((stage, index) => (
              <div
                key={stage.years}
                className={cx(
                  styles.timeLayer,
                  index === timeIndex && styles.timeLayerActive,
                )}
                data-tone={stage.tone}
                aria-hidden="true"
              >
                <span className={styles.timeOrb} />
              </div>
            ))}

            <div className={styles.timeOverlay} aria-hidden="true">
              <div className={styles.timeTop}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeStage.years}
                    className={styles.timeCount}
                    initial={reduced ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={stageTransition}
                  >
                    <strong>{activeStage.years}</strong>
                    <span>лет спустя</span>
                  </motion.div>
                </AnimatePresence>
                <span className={styles.timeMark}>
                  FRIEREN / {padNumber(timeIndex + 1)}
                </span>
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={activeStage.years}
                  className={styles.timeCaption}
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={stageTransition}
                >
                  {activeStage.caption}
                </motion.p>
              </AnimatePresence>
            </div>

            <p className="srOnly" role="status" aria-live="polite">
              Через {activeStage.years} лет. {activeStage.caption}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

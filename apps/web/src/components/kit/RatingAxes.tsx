"use client";

import { motion, useReducedMotion } from "motion/react";

import type { EditorialAxis as RatingAxis } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import { formatAxisValue } from "@/lib/format";
import { EASE_OUT } from "@/lib/motion";
import styles from "./RatingAxes.module.scss";

export type RatingAxesTone = "terminal" | "paper";

type RatingAxesProps = {
  axes: readonly RatingAxis[];
  tone: RatingAxesTone;
};

/** Анимированная разбивка оценки по осям. */
export function RatingAxes({ axes, tone }: RatingAxesProps) {
  const reduced = useReducedMotion();

  return (
    <div className={cx(styles.axes, styles[tone])}>
      {axes.map((axis, index) => (
        <div className={styles.axis} key={axis.label}>
          <div className={styles.axisHead}>
            <span>{axis.label}</span>
            <span>{formatAxisValue(axis.value)}</span>
          </div>
          <div className={styles.axisTrack}>
            <motion.span
              className={styles.axisFill}
              initial={
                reduced ? { scaleX: axis.value / 10 } : { scaleX: 0 }
              }
              whileInView={{ scaleX: axis.value / 10 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{
                duration: reduced ? 0 : 1,
                ease: EASE_OUT,
                delay: 0.08 * index,
              }}
              style={{ transformOrigin: "left center" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import type { TitleCharacter as Character } from "@/lib/api-types";
import { padNumber } from "@/lib/format";
import { EASE_OUT } from "@/lib/motion";
import styles from "./frieren.module.scss";

type FrierenCharacterInfoProps = {
  character: Character;
  index: number;
  total: number;
};

export function FrierenCharacterInfo({
  character,
  index,
  total,
}: FrierenCharacterInfoProps) {
  const reduced = useReducedMotion();
  const transition = reduced
    ? { duration: 0 }
    : { duration: 0.3, ease: EASE_OUT };

  return (
    <div className={styles.charInfo}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={character.id}
          className={styles.charInfoBody}
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={transition}
        >
          <div className={styles.charInfoMeta}>
            <span>
              {padNumber(index + 1)} / {padNumber(total)}
            </span>
            <span>{character.spec}</span>
          </div>
          <h3 className={styles.charNameBig}>{character.name}</h3>
          <p className={styles.charOriginal}>
            {character.originalName} · {character.role}
          </p>
          <blockquote className={styles.charQuote}>{character.quote}</blockquote>
          <p className={styles.charNote}>{character.note}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

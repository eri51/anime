"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Deck } from "@/components/kit/deck/Deck";
import type { DeckApi } from "@/components/kit/deck/useDeck";
import { CoverCard } from "@/components/home/CoverCard";
import type { LibraryEntry } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import { padNumber } from "@/lib/format";
import {
  libraryProgressUnit,
  libraryStatusLabel,
} from "@/lib/library";
import styles from "./HomeView.module.scss";

type HistoryDeckCardsProps = {
  entries: LibraryEntry[];
  deck: DeckApi;
};

export function HistoryDeckCards({ entries, deck }: HistoryDeckCardsProps) {
  const reduced = useReducedMotion();
  const active = entries[deck.index] ?? entries[0];

  if (!active) return null;

  const activeTitle = active.title;

  return (
    <div className={styles.stage}>
      <AnimatePresence>
        <motion.div
          key={`glow-${activeTitle.slug}`}
          className={styles.stageGlow}
          style={{
            background: `radial-gradient(circle at 50% 42%, ${activeTitle.theme.accent}66, transparent 62%)`,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.6 }}
          aria-hidden="true"
        />
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        <motion.span
          key={`watermark-${activeTitle.slug}`}
          className={styles.stageWatermark}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.55 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.45 }}
          aria-hidden="true"
        >
          {padNumber(deck.index + 1)}
        </motion.span>
      </AnimatePresence>

      <Deck
        deck={deck}
        items={entries}
        getKey={(entry) => entry.title.slug}
        label="Колода истории"
        className={styles.deck}
        effect="coverflow"
        slideWidth="clamp(246px, 62vw, 376px)"
        gap="clamp(16px, 2.4vw, 30px)"
        getAnnouncement={(_, entry) => {
          const progress =
            entry.progress !== null
              ? `, ${entry.progress} ${libraryProgressUnit(entry.title.kind)}`
              : "";
          return `Запись ${deck.index + 1} из ${entries.length}: ${entry.title.title}, ${libraryStatusLabel(entry.status, entry.title.kind)}${progress}.`;
        }}
        renderItem={(entry, _index, cardActive) => (
          <CoverCard title={entry.title} active={cardActive} />
        )}
      />

      <div className={styles.controls}>
        <div className={styles.arrows}>
          <button
            type="button"
            className={styles.arrow}
            onClick={deck.prev}
            disabled={!deck.canPrev}
            aria-label="Предыдущий тайтл"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            className={styles.arrow}
            onClick={deck.next}
            disabled={!deck.canNext}
            aria-label="Следующий тайтл"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <p className={styles.counter} aria-hidden="true">
          <span>{padNumber(deck.index + 1)}</span> / {padNumber(entries.length)}
        </p>

        <div className={styles.ticks}>
          {entries.map((entry, index) => (
            <button
              key={entry.title.slug}
              type="button"
              className={cx(
                styles.tick,
                index === deck.index && styles.tickActive,
              )}
              onClick={() => deck.goTo(index)}
              aria-label={`Перейти к тайтлу ${index + 1}: ${entry.title.title}`}
              aria-current={index === deck.index ? "true" : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

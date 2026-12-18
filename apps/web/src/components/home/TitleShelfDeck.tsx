"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { Deck } from "@/components/kit/deck/Deck";
import type { DeckApi } from "@/components/kit/deck/useDeck";
import { CoverCard } from "@/components/home/CoverCard";
import type { TitleSummary as Title } from "@/lib/api-types";
import { cx } from "@/lib/cx";
import { formatScore, padNumber } from "@/lib/format";
import styles from "./HomeView.module.scss";

type TitleShelfDeckProps = {
  titles: Title[];
  deck: DeckApi;
};

export function TitleShelfDeck({ titles, deck }: TitleShelfDeckProps) {
  const reduced = useReducedMotion();
  const active = titles[deck.index] ?? titles[0];

  if (!active) return null;

  return (
    <div className={styles.stage}>
      <AnimatePresence>
        <motion.div
          key={`glow-${active.slug}`}
          className={styles.stageGlow}
          style={{
            background: `radial-gradient(circle at 50% 42%, ${active.theme.accent}66, transparent 62%)`,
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
          key={`watermark-${active.slug}`}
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
        items={titles}
        getKey={(title) => title.slug}
        label="Полка тайтлов"
        className={styles.deck}
        effect="coverflow"
        slideWidth="clamp(246px, 62vw, 376px)"
        gap="clamp(16px, 2.4vw, 30px)"
        getAnnouncement={(_, item) =>
          `Тайтл ${deck.index + 1} из ${titles.length}: ${item.title}, оценка ${formatScore(item.editorialReview.score)} из 10.`
        }
        renderItem={(title, _index, cardActive) => (
          <CoverCard title={title} active={cardActive} />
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
          <span>{padNumber(deck.index + 1)}</span> / {padNumber(titles.length)}
        </p>

        <div className={styles.ticks}>
          {titles.map((title, index) => (
            <button
              key={title.slug}
              type="button"
              className={cx(
                styles.tick,
                index === deck.index && styles.tickActive,
              )}
              onClick={() => deck.goTo(index)}
              aria-label={`Перейти к тайтлу ${index + 1}: ${title.title}`}
              aria-current={index === deck.index ? "true" : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

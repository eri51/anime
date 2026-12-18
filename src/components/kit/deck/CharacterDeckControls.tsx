"use client";

import type { CSSProperties } from "react";

import { cx } from "@/lib/cx";
import { padNumber } from "@/lib/format";
import type { DeckApi } from "./useDeck";
import styles from "./CharacterDeckControls.module.scss";

type CharacterDeckItem = {
  id: string;
  name: string;
  accent: string;
};

type CharacterDeckControlsProps<T extends CharacterDeckItem> = {
  deck: DeckApi;
  items: readonly T[];
  getTickLabel: (item: T) => string;
};

/** Стрелки, счётчик и точечная навигация для колоды персонажей. */
export function CharacterDeckControls<T extends CharacterDeckItem>({
  deck,
  items,
  getTickLabel,
}: CharacterDeckControlsProps<T>) {
  return (
    <div className={styles.controls}>
      <div className={styles.arrows}>
        <button
          type="button"
          className={styles.arrow}
          onClick={deck.prev}
          disabled={!deck.canPrev}
          aria-label="Предыдущий персонаж"
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          className={styles.arrow}
          onClick={deck.next}
          disabled={!deck.canNext}
          aria-label="Следующий персонаж"
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <p className={styles.counter} aria-hidden="true">
        <span>{padNumber(deck.index + 1)}</span> / {padNumber(deck.count)}
      </p>

      <div className={styles.ticks}>
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={cx(
              styles.tick,
              index === deck.index && styles.tickActive,
            )}
            style={{ "--tick-color": item.accent } as CSSProperties}
            onClick={() => deck.goTo(index)}
            aria-label={getTickLabel(item)}
            aria-current={index === deck.index ? "true" : undefined}
          />
        ))}
      </div>
    </div>
  );
}

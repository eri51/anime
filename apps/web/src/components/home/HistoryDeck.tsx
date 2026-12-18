"use client";

import { SectionLabel } from "@/components/kit/SectionLabel";
import { useDeck } from "@/components/kit/deck/useDeck";
import { HistoryDeckCards } from "@/components/home/HistoryDeckCards";
import { HistoryDeckInfo } from "@/components/home/HistoryDeckInfo";
import type { LibraryEntry } from "@/lib/api-types";
import styles from "./HomeView.module.scss";

type HistoryDeckProps = {
  entries: LibraryEntry[];
};

export function HistoryDeck({ entries }: HistoryDeckProps) {
  const deck = useDeck({ count: entries.length });
  const active = entries[deck.index] ?? entries[0];

  if (!active) return null;

  return (
    <section className={styles.shelf} id="history" aria-labelledby="history-title">
      <SectionLabel
        variant="home"
        number="01"
        label="История"
        meta="последние просмотры"
      />

      <div className={styles.shelfHead}>
        <h2 className={styles.shelfTitle} id="history-title">
          История <span>просмотров</span>
        </h2>
        <p className={styles.shelfHint}>
          Тяни колоду или жми ← →. Карточки ведут на страницы тайтлов.
        </p>
      </div>

      <div className={styles.shelfLayout}>
        <HistoryDeckCards entries={entries} deck={deck} />
        <HistoryDeckInfo
          entry={active}
          index={deck.index}
          total={entries.length}
        />
      </div>
    </section>
  );
}

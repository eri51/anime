"use client";

import { SectionLabel } from "@/components/kit/SectionLabel";
import { useDeck } from "@/components/kit/deck/useDeck";
import { TitleShelfDeck } from "@/components/home/TitleShelfDeck";
import { TitleShelfInfo } from "@/components/home/TitleShelfInfo";
import type { TitleSummary as Title } from "@/lib/api-types";
import { padNumber } from "@/lib/format";
import styles from "./HomeView.module.scss";

type TitleShelfProps = {
  titles: Title[];
  exhibitCount: number;
};

export function TitleShelf({ titles, exhibitCount }: TitleShelfProps) {
  const deck = useDeck({ count: titles.length });
  const active = titles[deck.index] ?? titles[0];

  if (!active) return null;

  return (
    <section className={styles.shelf} id="shelf" aria-labelledby="shelf-title">
      <SectionLabel
        variant="home"
        number="01"
        label="Полка"
        meta={`${exhibitCount} / ${padNumber(titles.length)} собрано`}
      />

      <div className={styles.shelfHead}>
        <h2 className={styles.shelfTitle} id="shelf-title">
          Витрина <span>впечатлений</span>
        </h2>
        <p className={styles.shelfHint}>
          Тяни колоду или жми ← →. Выбери историю — откроется её экспонат.
        </p>
      </div>

      <div className={styles.shelfLayout}>
        <TitleShelfDeck titles={titles} deck={deck} />
        <TitleShelfInfo
          title={active}
          index={deck.index}
          total={titles.length}
        />
      </div>
    </section>
  );
}

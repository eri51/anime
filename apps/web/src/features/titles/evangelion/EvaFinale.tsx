import Link from "next/link";

import type { TitleDetail as Title, TitleSummary } from "@/lib/api-types";
import { Reveal } from "@/components/kit/Reveal";
import { SectionLabel } from "@/components/kit/SectionLabel";
import { formatScore, padNumber } from "@/lib/format";
import { formatRatingsCount } from "@/lib/rating-metrics";
import styles from "./eva.module.scss";

type EvaFinaleProps = {
  title: Title;
  exhibitIndex: number;
  nextTitle: TitleSummary;
};

export function EvaFinale({
  title,
  exhibitIndex,
  nextTitle,
}: EvaFinaleProps) {
  return (
    <section className={styles.final} aria-labelledby="final-title">
      <Reveal>
        <SectionLabel number="04" label="Выход" meta="конец записи" />
      </Reveal>

      <Reveal>
        <h2 className={styles.finalTitle} id="final-title">
          Оценка остаётся.
          <br />
          <span>Впечатление — тоже.</span>
        </h2>
      </Reveal>

      <div className={styles.finalRow}>
        <Reveal className={styles.finalScore}>
          <strong>
            {title.readerRating.average !== null
              ? formatScore(title.readerRating.average)
              : "—"}
          </strong>
          {title.readerRating.average !== null ? <span>/ 10</span> : null}
          <p>
            {title.readerRating.count > 0
              ? formatRatingsCount(title.readerRating.count)
              : "оценок пока нет"}
          </p>
        </Reveal>

        <Reveal delay={0.08} className={styles.finalNextWrap}>
          <Link href={`/exhibit/${nextTitle.slug}`} className={styles.finalNext}>
            <span className={styles.finalNextKicker}>Следующий экспонат</span>
            <span className={styles.finalNextTitle}>
              {nextTitle.title}
              <span aria-hidden="true"> ↗</span>
            </span>
          </Link>
        </Reveal>
      </div>

      <div className={styles.finalBottom}>
        <Link href="/" className={styles.finalBack}>
          <span aria-hidden="true">←</span> Вернуться на главную
        </Link>
        <p>
          EDELWEISS / экспонат {padNumber(exhibitIndex)} / {title.title}
        </p>
      </div>
    </section>
  );
}

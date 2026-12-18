import type { TitleDetail as Title } from "@/lib/api-types";
import { Reveal } from "@/components/kit/Reveal";
import { SectionLabel } from "@/components/kit/SectionLabel";
import { formatDate, formatScore } from "@/lib/format";
import { formatRatingsCount } from "@/lib/rating-metrics";
import { splitParagraphs } from "@/lib/text";
import styles from "./eva.module.scss";

type EvaVerdictProps = {
  title: Title;
};

export function EvaVerdict({ title }: EvaVerdictProps) {
  const noteParagraphs = splitParagraphs(title.editorialReview.note);
  const readerRating = title.readerRating;
  const hasReaderRating =
    readerRating.count > 0 && readerRating.average !== null;

  return (
    <section
      className={styles.verdict}
      id="verdict"
      aria-labelledby="verdict-title"
    >
      <Reveal>
        <SectionLabel
          number="02"
          label="Вердикт"
          meta="вердикт и оценка"
        />
      </Reveal>

      <div className={styles.verdictGrid}>
        <Reveal className={styles.verdictScoreWrap}>
          <p className={styles.verdictKicker}>Оценка читателей</p>
          <div className={styles.verdictScore}>
            <span className={styles.verdictScoreValue}>
              {hasReaderRating
                ? formatScore(readerRating.average!)
                : "—"}
            </span>
            {hasReaderRating ? (
              <span className={styles.verdictScoreMax}>/ 10</span>
            ) : null}
          </div>
          <p className={styles.verdictDate}>
            {readerRating.count > 0
              ? formatRatingsCount(readerRating.count)
              : "оценок пока нет"}
          </p>
        </Reveal>

        <Reveal className={styles.verdictText} delay={0.08}>
          <h2 className={styles.verdictHeadline} id="verdict-title">
            {title.editorialReview.headline}
          </h2>
          <div className={styles.verdictNote}>
            {noteParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className={styles.verdictDate}>
            Завершено · {formatDate(title.editorialReview.finishedAt)}
          </p>
          <div className={styles.verdictStamp} aria-hidden="true">
            <span>ПРОВЕРЕНО</span>
            <span>ЛИЧНЫЙ АРХИВ</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

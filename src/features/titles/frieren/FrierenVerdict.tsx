import type { Title } from "@/content/types";
import { RatingAxes } from "@/components/kit/RatingAxes";
import { Reveal } from "@/components/kit/Reveal";
import { SectionLabel } from "@/components/kit/SectionLabel";
import { formatDate, formatScore } from "@/lib/format";
import { splitParagraphs } from "@/lib/text";
import styles from "./frieren.module.scss";

type FrierenVerdictProps = {
  title: Title;
};

export function FrierenVerdict({ title }: FrierenVerdictProps) {
  const noteParagraphs = splitParagraphs(title.rating.note);

  return (
    <section
      className={styles.verdict}
      id="verdict"
      aria-labelledby="verdict-title"
    >
      <Reveal>
        <SectionLabel number="02" label="Вердикт" meta="личная оценка" />
      </Reveal>

      <div className={styles.verdictGrid}>
        <Reveal className={styles.verdictSide}>
          <p className={styles.verdictKicker}>Личный вердикт</p>
          <div className={styles.verdictScore}>
            <span className={styles.verdictScoreValue}>
              {formatScore(title.rating.score)}
            </span>
            <span className={styles.verdictScoreMax}>/ 10</span>
          </div>
          <p className={styles.verdictDate}>
            Завершено · {formatDate(title.rating.finishedAt)}
          </p>
          <RatingAxes axes={title.rating.axes} tone="paper" />
        </Reveal>

        <Reveal className={styles.verdictText} delay={0.08}>
          <h2 className={styles.verdictHeadline} id="verdict-title">
            {title.rating.headline}
          </h2>
          <div className={styles.verdictNote}>
            {noteParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

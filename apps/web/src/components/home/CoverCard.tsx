import type { TitleSummary as Title } from "@/lib/api-types";
import { CoverArt } from "@/components/media/CoverArt";
import { formatScore } from "@/lib/format";
import styles from "./CoverCard.module.scss";

type CoverCardProps = {
  title: Title;
  active: boolean;
};

export function CoverCard({ title, active }: CoverCardProps) {
  const score = formatScore(title.editorialReview.score);

  return (
    <article
      className={styles.card}
      data-active={active || undefined}
      data-status={title.exhibitStatus}
      aria-label={`${title.title}, оценка ${score} из 10`}
    >
      <div className={styles.art}>
        <CoverArt title={title} />
      </div>

      {title.exhibitStatus === "IN_PROGRESS" ? (
        <span className={styles.badge}>в работе</span>
      ) : null}
    </article>
  );
}

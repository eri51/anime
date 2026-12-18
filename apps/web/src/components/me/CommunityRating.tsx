import type { TitleRatingsSummary } from "@/lib/api-types";
import { formatAxisValue, formatScore } from "@/lib/format";
import {
  formatRatingsCount,
  ratingMetricLabel,
} from "@/lib/rating-metrics";
import styles from "./TitlePersonalPanel.module.scss";

type CommunityRatingProps = {
  summary: TitleRatingsSummary | null;
  loading: boolean;
  error: string | null;
};

export function CommunityRating({
  summary,
  loading,
  error,
}: CommunityRatingProps) {
  return (
    <section
      className={styles.community}
      aria-labelledby="community-rating-title"
    >
      <div className={styles.communityHead}>
        <div>
          <p className={styles.blockKicker}>Сообщество</p>
          <h3 className={styles.communityTitle} id="community-rating-title">
            Средняя оценка читателей
          </h3>
        </div>
        {!loading && !error && summary && summary.count > 0 ? (
          <p className={styles.communityCount}>
            {formatRatingsCount(summary.count)}
          </p>
        ) : null}
      </div>

      {loading ? (
        <p className={styles.loading} role="status">
          Считаем оценки…
        </p>
      ) : error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : !summary || summary.count === 0 ? (
        <p className={styles.communityEmpty}>
          Оценок сообщества пока нет. Ваша оценка появится здесь первой.
        </p>
      ) : (
        <>
          <div className={styles.communityScore}>
            <strong>
              {summary.average !== null ? formatScore(summary.average) : "—"}
            </strong>
            <span>/ 10</span>
          </div>

          <div className={styles.communityMetrics}>
            {summary.metrics.map((metric) => (
              <div className={styles.communityMetric} key={metric.metric}>
                <div className={styles.communityMetricHead}>
                  <span>{ratingMetricLabel(metric.metric)}</span>
                  <span>
                    {metric.average !== null
                      ? formatAxisValue(metric.average)
                      : "—"}
                  </span>
                </div>
                <div className={styles.barTrack} aria-hidden="true">
                  <span
                    className={styles.barFill}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, ((metric.average ?? 0) / 10) * 100),
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

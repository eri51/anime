import type { CSSProperties } from "react";

import type {
  LibraryStatus,
  ProfileStats as ProfileStatsData,
} from "@/lib/api-types";
import { formatScore, pluralizeRu } from "@/lib/format";
import { libraryStatusLabel } from "@/lib/library";
import styles from "./ProfileStats.module.scss";

const STATUS_COLORS: Record<LibraryStatus, string> = {
  PLANNED: "#7dd3c8",
  IN_PROGRESS: "#b6a0ff",
  COMPLETED: "#f1ede4",
  ON_HOLD: "#d7a85c",
  DROPPED: "#8c6b72",
};

type ProfileStatsProps = {
  stats: ProfileStatsData;
};

function buildChart(stats: ProfileStatsData): string {
  if (stats.total <= 0) {
    return "conic-gradient(color-mix(in srgb, var(--site-ink) 16%, transparent) 0% 100%)";
  }

  let cursor = 0;
  const stops: string[] = [];

  for (const item of stats.byStatus) {
    if (item.count <= 0) continue;

    const share = (item.count / stats.total) * 100;
    const end = cursor + share;
    stops.push(`${STATUS_COLORS[item.status]} ${cursor}% ${end}%`);
    cursor = end;
  }

  return `conic-gradient(${stops.join(", ")})`;
}

export function ProfileStats({ stats }: ProfileStatsProps) {
  const chart = buildChart(stats);
  const summary = stats.byStatus
    .map((item) => `${libraryStatusLabel(item.status, "ANIME")}: ${item.count}`)
    .join("; ");

  return (
    <div className={styles.stats}>
      <div className={styles.chartWrap}>
        <div
          className={styles.chart}
          style={{ "--stats-chart": chart } as CSSProperties}
          role="img"
          aria-label={`Распределение тайтлов по статусам. ${summary}`}
        >
          <div className={styles.chartCenter} aria-hidden="true">
            <strong>{stats.total}</strong>
            <span>
              {pluralizeRu(stats.total, "тайтл", "тайтла", "тайтлов")}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.details}>
        <div className={styles.legend}>
          {stats.byStatus.map((item) => (
            <div className={styles.legendItem} key={item.status}>
              <span
                className={styles.dot}
                style={{ background: STATUS_COLORS[item.status] }}
                aria-hidden="true"
              />
              <span className={styles.legendLabel}>
                {libraryStatusLabel(item.status, "ANIME")}
              </span>
              <strong className={styles.legendValue}>{item.count}</strong>
            </div>
          ))}
        </div>

        <div className={styles.miniStats}>
          <div className={styles.miniStat}>
            <span className={styles.miniLabel}>Оценено</span>
            <strong>{stats.rated}</strong>
          </div>
          <div className={styles.miniStat}>
            <span className={styles.miniLabel}>Средняя оценка</span>
            <strong>
              {stats.averageRating === null
                ? "—"
                : formatScore(stats.averageRating)}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}

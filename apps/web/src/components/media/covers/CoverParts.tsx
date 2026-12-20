import type { TitleSummary as Title } from "@/lib/api-types";
import { formatTitleEpisodes } from "@/lib/episodes";
import styles from "../CoverArt.module.scss";

type CoverMetaProps = {
  title: Title;
  label?: string;
};

export function CoverMeta({ title, label }: CoverMetaProps) {
  return (
    <div className={styles.coverMeta}>
      <span>{label ?? title.original}</span>
      <span>{title.year}</span>
    </div>
  );
}

type CoverFootProps = {
  title: Title;
  label: string;
};

export function CoverFoot({ title, label }: CoverFootProps) {
  return (
    <div className={styles.coverFoot}>
      <span>{label}</span>
      <span>{formatTitleEpisodes(title)}</span>
    </div>
  );
}

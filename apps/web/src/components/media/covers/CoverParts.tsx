import type { TitleSummary as Title } from "@/lib/api-types";
import { padNumber } from "@/lib/format";
import styles from "../CoverArt.module.scss";

type CoverMetaProps = {
  title: Title;
  label?: string;
};

export function CoverMeta({ title, label }: CoverMetaProps) {
  return (
    <div className={styles.coverMeta}>
      <span>{label ?? title.original}</span>
      <span>
        Exp. {padNumber(title.order)} — {title.year}
      </span>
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
      <span>{title.episodes}</span>
    </div>
  );
}

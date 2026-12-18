import { cx } from "@/lib/cx";
import { formatTitleFormat, padNumber } from "@/lib/format";
import { themeVars } from "@/lib/theme";
import styles from "../CoverArt.module.scss";
import { CoverFoot, CoverMeta } from "./CoverParts";
import type { CoverProps } from "./types";

/** Стандартная типографическая обложка для записей без изображения. */
export function DefaultCover({ title }: CoverProps) {
  return (
    <div
      className={cx(styles.poster, styles.defaultCover)}
      style={themeVars(title.theme)}
      data-cover="fallback"
      aria-hidden="true"
    >
      <CoverMeta title={title} />

      <span className={styles.defaultNumber} aria-hidden="true">
        {padNumber(title.order)}
      </span>

      <div className={styles.defaultBody}>
        <p className={styles.defaultKicker}>
          {formatTitleFormat(title.format)}
        </p>
        <p className={styles.defaultTitle}>{title.title}</p>
      </div>

      <CoverFoot title={title} label={title.tags.join(" / ")} />
    </div>
  );
}

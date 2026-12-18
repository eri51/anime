import { cx } from "@/lib/cx";
import { splitTitleLines } from "@/lib/text";
import { themeVars } from "@/lib/theme";
import styles from "../CoverArt.module.scss";
import { CoverFoot, CoverMeta } from "./CoverParts";
import type { CoverProps } from "./types";

export function AotCover({ title }: CoverProps) {
  const lines = splitTitleLines(title.title);

  return (
    <div
      className={cx(styles.poster, styles.aotCover)}
      style={themeVars(title.theme)}
      aria-hidden="true"
    >
      <CoverMeta title={title} />
      <div className={styles.aotField} />
      <div className={styles.aotBody}>
        <p className={styles.aotKicker}>За стеной</p>
        <p className={styles.aotTitle}>
          <span>{lines[0]}</span>
          <span>{lines[1]}</span>
        </p>
      </div>
      <CoverFoot title={title} label="стена / свобода / цена" />
    </div>
  );
}

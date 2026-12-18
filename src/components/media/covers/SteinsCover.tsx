import { cx } from "@/lib/cx";
import { themeVars } from "@/lib/theme";
import styles from "../CoverArt.module.scss";
import { CoverFoot, CoverMeta } from "./CoverParts";
import type { CoverProps } from "./types";

export function SteinsCover({ title }: CoverProps) {
  return (
    <div
      className={cx(styles.poster, styles.steinsCover)}
      style={themeVars(title.theme)}
      aria-hidden="true"
    >
      <CoverMeta title={title} label="Phone Microwave / Lab 01" />
      <div className={styles.steinsBody}>
        <div className={styles.stPanel}>
          <div className={styles.stMeter}>
            <span>Divergence Meter</span>
            <span>β / 1.130426</span>
          </div>
          <p className={styles.stNumber}>1.048596</p>
          <p className={styles.stLine}>World line α — Steins;Gate</p>
          <div className={styles.stMeta}>
            <span>2011.07.28 12:42</span>
            <span>El Psy Kongroo</span>
          </div>
        </div>
        <div className={styles.stTitleBlock}>
          <p className={styles.stKicker}>{title.original}</p>
          <p className={styles.stTitle}>{title.title}</p>
        </div>
      </div>
      <CoverFoot title={title} label="время / выбор / цена" />
    </div>
  );
}

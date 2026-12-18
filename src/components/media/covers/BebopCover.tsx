import { cx } from "@/lib/cx";
import { splitTitleLines } from "@/lib/text";
import { themeVars } from "@/lib/theme";
import styles from "../CoverArt.module.scss";
import { CoverFoot, CoverMeta } from "./CoverParts";
import type { CoverProps } from "./types";

export function BebopCover({ title }: CoverProps) {
  const lines = splitTitleLines(title.title);

  return (
    <div
      className={cx(styles.poster, styles.bebopCover)}
      style={themeVars(title.theme)}
      aria-hidden="true"
    >
      <CoverMeta title={title} label="See You Space Cowboy..." />
      <div className={styles.bebopDisc} />
      <div className={styles.bebopBody}>
        <p className={styles.bebopKicker}>3, 2, 1, Let&apos;s Jam</p>
        <p className={styles.bebopTitle}>
          <span>{lines[0]}</span>
          <span>{lines[1]}</span>
        </p>
      </div>
      <CoverFoot title={title} label="джаз / космос / уход" />
    </div>
  );
}

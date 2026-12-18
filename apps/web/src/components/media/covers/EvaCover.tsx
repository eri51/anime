import { cx } from "@/lib/cx";
import { themeVars } from "@/lib/theme";
import styles from "../CoverArt.module.scss";
import { CoverFoot, CoverMeta } from "./CoverParts";
import type { CoverProps } from "./types";

export function EvaCover({ title }: CoverProps) {
  return (
    <div
      className={cx(styles.poster, styles.evaCover)}
      style={themeVars(title.theme)}
      aria-hidden="true"
    >
      <CoverMeta title={title} label="NERV / TOKYO-3" />
      <span className={styles.evaHazard} />
      <div className={styles.evaSun}>
        <span>01</span>
      </div>
      <div className={styles.evaBody}>
        <p className={styles.evaKicker}>Neon Genesis</p>
        <p className={styles.evaTitle}>{title.title}</p>
      </div>
      <CoverFoot title={title} label={title.tags.join(" / ")} />
    </div>
  );
}

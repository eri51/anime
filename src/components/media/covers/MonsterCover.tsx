import { cx } from "@/lib/cx";
import { padNumber } from "@/lib/format";
import { themeVars } from "@/lib/theme";
import styles from "../CoverArt.module.scss";
import { CoverFoot, CoverMeta } from "./CoverParts";
import type { CoverProps } from "./types";

export function MonsterCover({ title }: CoverProps) {
  const word = title.title.replace(/\s+/g, "").toUpperCase();

  return (
    <div
      className={cx(styles.poster, styles.monsterCover)}
      style={themeVars(title.theme)}
      aria-hidden="true"
    >
      <CoverMeta title={title} />
      <span className={styles.monsterMark}>
        {padNumber(title.order)}
      </span>
      <div className={styles.monsterBody}>
        <span className={styles.monsterAccent} />
        <p className={styles.monsterKicker}>Досье / 511-Kinderheim</p>
        <p className={styles.monsterTitle}>
          <span>{word.slice(0, 3)}</span>
          <span>{word.slice(3)}</span>
        </p>
      </div>
      <CoverFoot title={title} label="доктор тенма / поиск / европа" />
    </div>
  );
}

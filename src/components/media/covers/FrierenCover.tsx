import type { CSSProperties } from "react";

import { padNumber } from "@/lib/format";
import styles from "../CoverArt.module.scss";
import type { CoverProps } from "./types";

export function FrierenCover({ title }: CoverProps) {
  const style = {
    "--fri-paper": "#f8f2e5",
    "--fri-ink": title.theme.ink,
    "--fri-gold": title.theme.accent,
    "--fri-deep": title.theme.ink,
  } as CSSProperties;

  return (
    <div className={styles.friCover} style={style} aria-hidden="true">
      <div className={styles.friMark}>100</div>

      <div className={styles.friTop}>
        <span>{title.romaji}</span>
        <span>
          Exp. {padNumber(title.order)} — {title.year}
        </span>
      </div>

      <div className={styles.friBody}>
        <p className={styles.friSubtitle}>провожающая в последний путь</p>
        <p className={styles.friTitle}>{title.title}</p>
        <span className={styles.friRule} />
      </div>

      <div className={styles.friBand}>
        <span>путь / память / 100 лет</span>
        <span>{title.episodes}</span>
      </div>
    </div>
  );
}

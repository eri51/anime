import type { CSSProperties } from "react";

import type { TitleCharacter as Character } from "@/lib/api-types";
import { padNumber } from "@/lib/format";
import { EvaSignal, type EvaSignalVariant } from "./EvaSignal";
import styles from "./eva.module.scss";

/** Карта id персонажа → вариант абстрактного сигнала. */
const SIGNAL_BY_ID: Record<string, EvaSignalVariant> = {
  shinji: "shinji",
  asuka: "asuka",
  rei: "rei",
  misato: "misato",
  kaworu: "kaworu",
};

type EvaCharacterCardProps = {
  character: Character;
  index: number;
  active: boolean;
};

export function EvaCharacterCard({
  character,
  index,
  active,
}: EvaCharacterCardProps) {
  return (
    <article
      className={styles.charCard}
      data-active={active || undefined}
      style={{ "--char-accent": character.accent } as CSSProperties}
      aria-label={`${character.name}, ${character.role}`}
    >
      <span className={styles.charCardNumber} aria-hidden="true">
        {padNumber(index + 1)}
      </span>
      <span className={styles.charCardTag} aria-hidden="true">
        {character.originalName}
      </span>
      <div className={styles.charGlyphWrap} aria-hidden="true">
        <EvaSignal
          variant={SIGNAL_BY_ID[character.id] ?? "shinji"}
          className={styles.charGlyph}
        />
      </div>
      <div className={styles.charCardMeta}>
        <p className={styles.charCardName}>{character.name}</p>
        <p className={styles.charCardRole}>{character.role}</p>
      </div>
    </article>
  );
}

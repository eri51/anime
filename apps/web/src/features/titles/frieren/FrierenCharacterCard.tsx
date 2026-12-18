import type { CSSProperties } from "react";

import type { TitleCharacter as Character } from "@/lib/api-types";
import { padNumber } from "@/lib/format";
import {
  FrierenEmblem,
  type FrierenEmblemVariant,
} from "./FrierenEmblem";
import styles from "./frieren.module.scss";

/** Карта id спутника → вариант абстрактной эмблемы. */
const EMBLEM_BY_ID: Record<string, FrierenEmblemVariant> = {
  frieren: "moon",
  fern: "star",
  stark: "sun",
};

type FrierenCharacterCardProps = {
  character: Character;
  index: number;
  active: boolean;
};

export function FrierenCharacterCard({
  character,
  index,
  active,
}: FrierenCharacterCardProps) {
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
      <div className={styles.charEmblemWrap} aria-hidden="true">
        <FrierenEmblem
          variant={EMBLEM_BY_ID[character.id] ?? "star"}
          className={styles.charEmblem}
        />
      </div>
      <div className={styles.charCardMeta}>
        <p className={styles.charCardName}>{character.name}</p>
        <p className={styles.charCardRole}>{character.role}</p>
      </div>
    </article>
  );
}

"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { CSSProperties } from "react";

import type { TitleCharacter as Character } from "@/lib/api-types";
import { Deck } from "@/components/kit/deck/Deck";
import { CharacterDeckControls } from "@/components/kit/deck/CharacterDeckControls";
import { useDeck } from "@/components/kit/deck/useDeck";
import { Reveal } from "@/components/kit/Reveal";
import { SectionLabel } from "@/components/kit/SectionLabel";
import { padNumber } from "@/lib/format";
import { EvaCharacterCard } from "./EvaCharacterCard";
import { EvaCharacterInfo } from "./EvaCharacterInfo";
import styles from "./eva.module.scss";

type EvaCharactersProps = {
  characters: Character[];
};

export function EvaCharacters({ characters }: EvaCharactersProps) {
  const reduced = useReducedMotion();
  const charDeck = useDeck({ count: characters.length });
  const activeChar = characters[charDeck.index] ?? characters[0];

  if (!activeChar) return null;

  return (
    <section
      className={styles.characters}
      aria-labelledby="characters-title"
      style={{ "--char": activeChar.accent } as CSSProperties}
    >
      <AnimatePresence>
        <motion.div
          key={`glow-${activeChar.id}`}
          className={styles.charGlow}
          style={{
            background: `radial-gradient(ellipse at 24% 46%, ${activeChar.accent}33, transparent 58%)`,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.55 }}
          aria-hidden="true"
        />
      </AnimatePresence>

      <div className={styles.inner}>
        <Reveal>
          <SectionLabel
            number="03"
            label="Персонажи"
            meta={`${padNumber(characters.length)} человек`}
          />
        </Reveal>

        <div className={styles.charHead}>
          <Reveal>
            <h2 className={styles.charTitle} id="characters-title">
              Люди по ту сторону <span>брони</span>
            </h2>
          </Reveal>
          <Reveal delay={0.06}>
            <p className={styles.charHint}>
              Пять персонажей, между которыми распределена вся тяжесть
              сериала. Выбери — и терминал перестроится.
            </p>
          </Reveal>
        </div>

        <div className={styles.charLayout}>
          <div className={styles.charStage}>
            <Deck
              deck={charDeck}
              items={characters}
              getKey={(character) => character.id}
              label="Персонажи Евангелиона"
              effect="soft"
              slideWidth="clamp(214px, 22vw, 304px)"
              gap="clamp(14px, 2vw, 26px)"
              className={styles.charDeck}
              getAnnouncement={(_, character) =>
                `Персонаж ${charDeck.index + 1} из ${characters.length}: ${character.name}, ${character.role}.`
              }
              renderItem={(character, index, active) => (
                <EvaCharacterCard
                  character={character}
                  index={index}
                  active={active}
                />
              )}
            />

            <CharacterDeckControls
              deck={charDeck}
              items={characters}
              getTickLabel={(character) => `Выбрать персонажа: ${character.name}`}
            />
          </div>

          <EvaCharacterInfo
            character={activeChar}
            index={charDeck.index}
            total={characters.length}
          />
        </div>
      </div>
    </section>
  );
}

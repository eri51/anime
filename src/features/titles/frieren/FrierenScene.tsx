"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type CSSProperties } from "react";

import type { Character, Title } from "@/content/types";
import { Deck } from "@/components/kit/deck/Deck";
import { useDeck } from "@/components/kit/deck/useDeck";
import { Reveal } from "@/components/kit/Reveal";
import { ExhibitNav } from "@/components/site/ExhibitNav";
import { cx } from "@/lib/cx";
import { EASE_OUT } from "@/lib/motion";
import { themeVars } from "@/lib/theme";
import {
  FrierenEmblem,
  type FrierenEmblemVariant,
} from "./FrierenEmblem";
import styles from "./frieren.module.scss";

type FrierenSceneProps = {
  title: Title;
  exhibitIndex: number;
  exhibitTotal: number;
  nextTitle: Title;
};

type TimeTone = "morning" | "dusk" | "night";

type TimeStage = {
  years: number;
  label: string;
  caption: string;
  tone: TimeTone;
};

function score(value: number) {
  return value.toFixed(1).replace(".", ",");
}

function axisValue(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(".", ",");
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function dateLabel(iso: string) {
  const [year, month, day] = iso.split("-");
  return `${day}.${month}.${year}`;
}

const TIME_STAGES: TimeStage[] = [
  {
    years: 10,
    label: "10 лет",
    tone: "morning",
    caption:
      "Ферн стала сильнее. Штарк всё ещё громко ест. Фрирен впервые замечает, что привыкла к их шагам.",
  },
  {
    years: 50,
    label: "50 лет",
    tone: "dusk",
    caption:
      "Города изменились, старые друзья постарели. Она всё ещё помнит, какой чай любил Химмель.",
  },
  {
    years: 100,
    label: "100 лет",
    tone: "night",
    caption:
      "Для неё век — короткая прогулка. Для людей — вся жизнь. Она идёт дальше и учится не забывать.",
  },
];

const DUST = [
  { left: "12%", top: "34%", size: 4, delay: -2, duration: 12 },
  { left: "21%", top: "48%", size: 2.6, delay: -7, duration: 15 },
  { left: "32%", top: "26%", size: 3.2, delay: -4, duration: 13 },
  { left: "45%", top: "42%", size: 2.2, delay: -9, duration: 16 },
  { left: "56%", top: "22%", size: 3.6, delay: -5, duration: 14 },
  { left: "67%", top: "36%", size: 2.8, delay: -11, duration: 17 },
  { left: "76%", top: "20%", size: 4.2, delay: -3, duration: 13 },
  { left: "86%", top: "40%", size: 2.4, delay: -8, duration: 15 },
  { left: "39%", top: "56%", size: 2, delay: -6, duration: 18 },
  { left: "62%", top: "52%", size: 2.2, delay: -10, duration: 19 },
];

/** У Фрирен нет рисованных портретов: у каждого спутника свой знак. */
const EMBLEM_BY_ID: Record<string, FrierenEmblemVariant> = {
  frieren: "moon",
  fern: "star",
  stark: "sun",
};

function CompanionCard({
  character,
  index,
  active,
}: {
  character: Character;
  index: number;
  active: boolean;
}) {
  return (
    <article
      className={styles.charCard}
      data-active={active || undefined}
      style={{ "--char-accent": character.accent } as CSSProperties}
      aria-label={`${character.name}, ${character.role}`}
    >
      <span className={styles.charCardNumber} aria-hidden="true">
        {pad(index + 1)}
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

export function FrierenScene({
  title,
  exhibitIndex,
  exhibitTotal,
  nextTitle,
}: FrierenSceneProps) {
  const reduced = useReducedMotion();
  const characters = title.characters;
  const noteParagraphs = title.rating.note.split("\n\n");

  const charDeck = useDeck({ count: characters.length });
  const activeChar = characters[charDeck.index] ?? characters[0];

  const [timeIndex, setTimeIndex] = useState(0);
  const activeStage = TIME_STAGES[timeIndex] ?? TIME_STAGES[0];

  const infoTransition = reduced
    ? { duration: 0 }
    : { duration: 0.3, ease: EASE_OUT };
  const stageTransition = reduced
    ? { duration: 0 }
    : { duration: 0.4, ease: EASE_OUT };

  if (!activeChar) return null;

  return (
    <main className={styles.page} style={themeVars(title.theme)}>
      <ExhibitNav
        index={exhibitIndex}
        total={exhibitTotal}
        next={nextTitle}
        title={title.title}
      />

      {/* ——— 01 / Открытие ——— */}
      <section className={styles.hero} aria-labelledby="frieren-title">
        <div className={styles.heroGlow} aria-hidden="true" />
        <div className={styles.heroGhost} aria-hidden="true">
          100
        </div>

        <div className={styles.heroDust} aria-hidden="true">
          {DUST.map((particle, index) => (
            <span
              key={index}
              className={styles.dust}
              style={{
                left: particle.left,
                top: particle.top,
                width: particle.size,
                height: particle.size,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
              }}
            />
          ))}
        </div>

        <div className={styles.heroContent}>
          <div className={styles.heroTop}>
            <motion.div
              className={styles.heroKicker}
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}
            >
              <span>Экспонат {pad(exhibitIndex)}</span>
              <span>{title.year}</span>
              <span>{title.format}</span>
              <span>{title.episodes}</span>
            </motion.div>

            <a href="#verdict" className={styles.heroScroll}>
              далее: вердикт <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className={styles.heroMain}>
            <motion.p
              className={styles.heroOriginal}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.2 }}
            >
              {title.original} · {title.romaji}
            </motion.p>

            <h1 className={styles.heroTitle} id="frieren-title">
              <span className={styles.heroTitleClip}>
                <motion.span
                  className={styles.heroTitleLine}
                  initial={reduced ? false : { y: "108%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, ease: EASE_OUT, delay: 0.25 }}
                >
                  {title.title}
                </motion.span>
              </span>
            </h1>

            <motion.p
              className={styles.heroSubtitle}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.42 }}
            >
              провожающая в последний путь
            </motion.p>

            <motion.p
              className={styles.heroLead}
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.52 }}
            >
              {title.logline}
            </motion.p>
          </div>

          <div className={styles.heroFoot} aria-hidden="true">
            <span>Личный экспонат</span>
            <span>
              {title.romaji} · {title.year}
            </span>
          </div>
        </div>
      </section>

      {/* ——— 02 / Вердикт ——— */}
      <section className={styles.verdict} id="verdict" aria-labelledby="verdict-title">
        <Reveal>
          <div className={styles.sectionLine}>
            <span>02</span>
            <span>Вердикт</span>
            <span className={styles.sectionRule} aria-hidden="true" />
            <span>личная оценка</span>
          </div>
        </Reveal>

        <div className={styles.verdictGrid}>
          <Reveal className={styles.verdictSide}>
            <p className={styles.verdictKicker}>Личный вердикт</p>
            <div className={styles.verdictScore}>
              <span className={styles.verdictScoreValue}>
                {score(title.rating.score)}
              </span>
              <span className={styles.verdictScoreMax}>/ 10</span>
            </div>
            <p className={styles.verdictDate}>
              Завершено · {dateLabel(title.rating.finishedAt)}
            </p>

            <div className={styles.axes}>
              {title.rating.axes.map((axis, index) => (
                <div className={styles.axis} key={axis.label}>
                  <div className={styles.axisHead}>
                    <span>{axis.label}</span>
                    <span>{axisValue(axis.value)}</span>
                  </div>
                  <div className={styles.axisTrack}>
                    <motion.span
                      className={styles.axisFill}
                      initial={
                        reduced ? { scaleX: axis.value / 10 } : { scaleX: 0 }
                      }
                      whileInView={{ scaleX: axis.value / 10 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{
                        duration: reduced ? 0 : 1,
                        ease: EASE_OUT,
                        delay: 0.08 * index,
                      }}
                      style={{ transformOrigin: "left center" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className={styles.verdictText} delay={0.08}>
            <h2 className={styles.verdictHeadline} id="verdict-title">
              {title.rating.headline}
            </h2>
            <div className={styles.verdictNote}>
              {noteParagraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ——— 03 / Спутники ——— */}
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
              background: `radial-gradient(ellipse at 72% 46%, ${activeChar.accent}38, transparent 58%)`,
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
            <div className={styles.sectionLine}>
              <span>03</span>
              <span>Спутники</span>
              <span className={styles.sectionRule} aria-hidden="true" />
              <span>{pad(characters.length)} героя</span>
            </div>
          </Reveal>

          <div className={styles.charHead}>
            <Reveal>
              <h2 className={styles.charTitle} id="characters-title">
                Те, кто идёт <span>рядом</span>
              </h2>
            </Reveal>
            <Reveal delay={0.06}>
              <p className={styles.charHint}>
                Фрирен редко говорит о чувствах прямо. Обычно за неё это
                делают те, кто рядом.
              </p>
            </Reveal>
          </div>

          <div className={styles.charLayout}>
            <div className={styles.charStage}>
              <Deck
                deck={charDeck}
                items={characters}
                getKey={(character) => character.id}
                label="Спутники Фрирен"
                effect="soft"
                slideWidth="clamp(214px, 22vw, 304px)"
                gap="clamp(14px, 2vw, 26px)"
                className={styles.charDeck}
                getAnnouncement={(_, character) =>
                  `Персонаж ${charDeck.index + 1} из ${characters.length}: ${character.name}, ${character.role}.`
                }
                renderItem={(character, index, active) => (
                  <CompanionCard
                    character={character}
                    index={index}
                    active={active}
                  />
                )}
              />

              <div className={styles.charControls}>
                <div className={styles.charArrows}>
                  <button
                    type="button"
                    className={styles.charArrow}
                    onClick={charDeck.prev}
                    disabled={!charDeck.canPrev}
                    aria-label="Предыдущий персонаж"
                  >
                    <span aria-hidden="true">←</span>
                  </button>
                  <button
                    type="button"
                    className={styles.charArrow}
                    onClick={charDeck.next}
                    disabled={!charDeck.canNext}
                    aria-label="Следующий персонаж"
                  >
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                <p className={styles.charCounter} aria-hidden="true">
                  <span>{pad(charDeck.index + 1)}</span> /{" "}
                  {pad(characters.length)}
                </p>

                <div className={styles.charTicks}>
                  {characters.map((character, index) => (
                    <button
                      key={character.id}
                      type="button"
                      className={cx(
                        styles.charTick,
                        index === charDeck.index && styles.charTickActive,
                      )}
                      style={
                        { "--tick-color": character.accent } as CSSProperties
                      }
                      onClick={() => charDeck.goTo(index)}
                      aria-label={`Выбрать персонажа: ${character.name}`}
                      aria-current={
                        index === charDeck.index ? "true" : undefined
                      }
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.charInfo}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeChar.id}
                  className={styles.charInfoBody}
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={infoTransition}
                >
                  <div className={styles.charInfoMeta}>
                    <span>
                      {pad(charDeck.index + 1)} / {pad(characters.length)}
                    </span>
                    <span>{activeChar.spec}</span>
                  </div>
                  <h3 className={styles.charNameBig}>{activeChar.name}</h3>
                  <p className={styles.charOriginal}>
                    {activeChar.originalName} · {activeChar.role}
                  </p>
                  <blockquote className={styles.charQuote}>
                    {activeChar.quote}
                  </blockquote>
                  <p className={styles.charNote}>{activeChar.note}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* ——— 04 / Время ——— */}
      <section className={styles.time} aria-labelledby="time-title">
        <div className={styles.timeInner}>
          <Reveal>
            <div className={cx(styles.sectionLine, styles.sectionLineLight)}>
              <span>04</span>
              <span>Время</span>
              <span className={styles.sectionRule} aria-hidden="true" />
              <span>10 · 50 · 100</span>
            </div>
          </Reveal>

          <div className={styles.timeHead}>
            <Reveal>
              <h2 className={styles.timeTitle} id="time-title">
                Время здесь идёт <span>по-другому</span>
              </h2>
            </Reveal>

            <Reveal className={styles.timeAside} delay={0.06}>
              <p>
                Для Фрирен десять лет — почти вчера. Для Ферн и Штарка — целая
                жизнь. Перемотай время и посмотри, что меняется.
              </p>
              <div
                className={styles.timeButtons}
                role="group"
                aria-label="Сколько лет прошло"
              >
                {TIME_STAGES.map((stage, index) => (
                  <button
                    key={stage.years}
                    type="button"
                    className={cx(
                      styles.timeButton,
                      index === timeIndex && styles.timeButtonActive,
                    )}
                    onClick={() => setTimeIndex(index)}
                    aria-pressed={index === timeIndex}
                  >
                    {stage.label}
                  </button>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.08}>
            <div className={styles.timePanel}>
              {TIME_STAGES.map((stage, index) => (
                <div
                  key={stage.years}
                  className={cx(
                    styles.timeLayer,
                    index === timeIndex && styles.timeLayerActive,
                  )}
                  data-tone={stage.tone}
                  aria-hidden="true"
                >
                  <span className={styles.timeOrb} />
                </div>
              ))}

              <div className={styles.timeOverlay} aria-hidden="true">
                <div className={styles.timeTop}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeStage.years}
                      className={styles.timeCount}
                      initial={reduced ? false : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                      transition={stageTransition}
                    >
                      <strong>{activeStage.years}</strong>
                      <span>лет спустя</span>
                    </motion.div>
                  </AnimatePresence>
                  <span className={styles.timeMark}>
                    FRIEREN / {pad(timeIndex + 1)}
                  </span>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={activeStage.years}
                    className={styles.timeCaption}
                    initial={reduced ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={stageTransition}
                  >
                    {activeStage.caption}
                  </motion.p>
                </AnimatePresence>
              </div>

              <p className="srOnly" role="status" aria-live="polite">
                Через {activeStage.years} лет. {activeStage.caption}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ——— 05 / Выход ——— */}
      <section className={styles.final} aria-labelledby="final-title">
        <Reveal>
          <div className={styles.sectionLine}>
            <span>05</span>
            <span>Выход</span>
            <span className={styles.sectionRule} aria-hidden="true" />
            <span>конец записи</span>
          </div>
        </Reveal>

        <Reveal>
          <h2 className={styles.finalTitle} id="final-title">
            История заканчивается.
            <br />
            <span>Путь — нет.</span>
          </h2>
        </Reveal>

        <div className={styles.finalRow}>
          <Reveal className={styles.finalScore}>
            <strong>{score(title.rating.score)}</strong>
            <span>/ 10</span>
            <p>{title.rating.headline}</p>
          </Reveal>

          <Reveal delay={0.08} className={styles.finalNextWrap}>
            <Link
              href={`/title/${nextTitle.slug}`}
              className={styles.finalNext}
            >
              <span className={styles.finalNextKicker}>
                Следующий экспонат
              </span>
              <span className={styles.finalNextTitle}>
                {nextTitle.title}
                <span aria-hidden="true"> ↗</span>
              </span>
            </Link>
          </Reveal>
        </div>

        <div className={styles.finalBottom}>
          <Link href="/" className={styles.finalBack}>
            <span aria-hidden="true">←</span> Вернуться на полку
          </Link>
          <p>
            Кадротека / экспонат {pad(exhibitIndex)} / {title.title}
          </p>
        </div>
      </section>
    </main>
  );
}

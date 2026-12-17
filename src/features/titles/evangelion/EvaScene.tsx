"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

import type { Character, Title } from "@/content/types";
import { Deck } from "@/components/kit/deck/Deck";
import { useDeck } from "@/components/kit/deck/useDeck";
import { Reveal } from "@/components/kit/Reveal";
import { Portrait } from "@/components/media/Portrait";
import { ExhibitNav } from "@/components/site/ExhibitNav";
import { cx } from "@/lib/cx";
import { EASE_OUT } from "@/lib/motion";
import { themeVars } from "@/lib/theme";
import styles from "./eva.module.scss";

type EvaSceneProps = {
  title: Title;
  exhibitIndex: number;
  exhibitTotal: number;
  nextTitle: Title;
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

function hexPoints(cx: number, cy: number, radius: number) {
  return Array.from({ length: 6 }, (_, step) => {
    const angle = (Math.PI / 180) * (60 * step - 90);
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(
      cy +
      radius * Math.sin(angle)
    ).toFixed(1)}`;
  }).join(" ");
}

const HEX_GRID = Array.from({ length: 11 }, (_, row) =>
  Array.from({ length: 14 }, (_, col) => {
    const horizontal = Math.sqrt(3) * 54;
    return {
      key: `${row}-${col}`,
      cx: -80 + col * horizontal + (row % 2 ? horizontal / 2 : 0),
      cy: -70 + row * 54 * 1.5,
    };
  }),
).flat();

function HexGrid({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 960 720"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.15">
        {HEX_GRID.map((cell) => (
          <polygon key={cell.key} points={hexPoints(cell.cx, cell.cy, 54)} />
        ))}
      </g>
    </svg>
  );
}

function AtField({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 600 600"
      aria-hidden="true"
      focusable="false"
    >
      <g className={styles.fieldSpin}>
        <circle
          cx="300"
          cy="300"
          r="286"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.38"
          strokeDasharray="2 10"
        />
        <polygon
          points={hexPoints(300, 300, 214)}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeOpacity="0.9"
        />
        <polygon
          points={hexPoints(300, 300, 164)}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeOpacity="0.62"
        />
        <polygon
          points={hexPoints(300, 300, 114)}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeOpacity="0.45"
        />
        <path
          d="M 300 26 V 80 M 300 520 V 574 M 26 300 H 80 M 520 300 H 574"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeOpacity="0.7"
        />
      </g>
      <circle
        cx="300"
        cy="300"
        r="238"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.16"
      />
      <circle
        cx="300"
        cy="300"
        r="82"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.32"
      />
      <text
        x="300"
        y="337"
        textAnchor="middle"
        className={styles.fieldGlyph}
        fill="currentColor"
      >
        01
      </text>
    </svg>
  );
}

function CharacterCard({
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
      <Portrait id={character.portrait} className={styles.charPortrait} />
      <div className={styles.charCardMeta}>
        <p className={styles.charCardName}>{character.name}</p>
        <p className={styles.charCardRole}>{character.role}</p>
      </div>
    </article>
  );
}

export function EvaScene({
  title,
  exhibitIndex,
  exhibitTotal,
  nextTitle,
}: EvaSceneProps) {
  const reduced = useReducedMotion();
  const characters = title.characters;

  const charDeck = useDeck({ count: characters.length });
  const activeChar = characters[charDeck.index] ?? characters[0];

  const panelRef = useRef<HTMLDivElement>(null);
  const noteParagraphs = title.rating.note.split("\n\n");

  const handleFieldMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    panel.style.setProperty(
      "--at-x",
      `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(2)}%`,
    );
    panel.style.setProperty(
      "--at-y",
      `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(2)}%`,
    );
  };

  const handleFieldLeave = () => {
    const panel = panelRef.current;
    if (!panel) return;
    panel.style.setProperty("--at-x", "50%");
    panel.style.setProperty("--at-y", "50%");
  };

  const infoTransition = reduced
    ? { duration: 0 }
    : { duration: 0.3, ease: EASE_OUT };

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
      <section className={styles.hero} aria-labelledby="eva-title">
        <div className={styles.heroBg} aria-hidden="true">
          <div className={styles.heroSun} />
          <div className={styles.heroGrid} />
          <div className={styles.heroFade} />
        </div>

        <motion.div
          className={styles.heroFieldWrap}
          initial={reduced ? false : { scale: 0.92, rotate: -7 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: reduced ? 0 : 1.7, ease: EASE_OUT }}
          aria-hidden="true"
        >
          <AtField className={styles.heroField} />
        </motion.div>

        <p className={styles.heroVertical} aria-hidden="true">
          TOKYO-3 / 2015 / PATTERN BLUE
        </p>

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
              <span aria-hidden="true">↓</span> далее: вердикт
            </a>
          </div>

          <div className={styles.heroBottom}>
            <div className={styles.heroTitleBlock}>
              <motion.p
                className={styles.heroOriginal}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.2 }}
              >
                Neon Genesis Evangelion · {title.romaji}
              </motion.p>

              <h1 className={styles.heroTitle} id="eva-title">
                <span className={styles.heroTitleClip}>
                  <motion.span
                    className={styles.heroTitleLine}
                    initial={reduced ? false : { y: "108%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1, ease: EASE_OUT, delay: 0.25 }}
                  >
                    ЕВАНГЕЛИОН
                  </motion.span>
                </span>
              </h1>

              <motion.p
                className={styles.heroLead}
                initial={reduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.45 }}
              >
                {title.logline}
              </motion.p>
            </div>

            <motion.dl
              className={styles.heroFacts}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.55 }}
            >
              <div>
                <dt>Оценка</dt>
                <dd>{score(title.rating.score)}</dd>
              </div>
              <div>
                <dt>Год</dt>
                <dd>{title.year}</dd>
              </div>
              <div>
                <dt>Формат</dt>
                <dd>{title.format}</dd>
              </div>
              <div>
                <dt>Эпизоды</dt>
                <dd>{title.episodes.replace(" эпизодов", "")}</dd>
              </div>
            </motion.dl>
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
          <Reveal className={styles.verdictScoreWrap}>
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
            <div className={styles.verdictStamp} aria-hidden="true">
              <span>ПРОВЕРЕНО</span>
              <span>ЛИЧНЫЙ АРХИВ</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ——— 03 / Персонажи ——— */}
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
            <div className={styles.sectionLine}>
              <span>03</span>
              <span>Персонажи</span>
              <span className={styles.sectionRule} aria-hidden="true" />
              <span>{pad(characters.length)} человек</span>
            </div>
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
                  <CharacterCard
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

      {/* ——— 04 / Среда ——— */}
      <section className={styles.environment} aria-labelledby="environment-title">
        <div className={styles.envCopy}>
          <Reveal>
            <div className={styles.sectionLine}>
              <span>04</span>
              <span>Среда</span>
              <span className={styles.sectionRule} aria-hidden="true" />
              <span>Токио-3</span>
            </div>
            <h2 className={styles.envTitle} id="environment-title">
              Город, который ждёт <span>удара</span>
            </h2>
            <p className={styles.envLead}>
              Токио-3 — не декорация. Это город-ловушка: дома уходят под
              землю, улицы становятся стенками, а над всем этим — штаб NERV и
              красное небо. Евангелион постоянно напоминает, что мир вокруг
              героев такой же хрупкий, как и они сами.
            </p>
            <ul className={styles.envList}>
              <li>
                <span>Токио-3</span>
                <span>город-крепость</span>
              </li>
              <li>
                <span>NERV</span>
                <span>штаб под землёй</span>
              </li>
              <li>
                <span>LCL</span>
                <span>жидкая граница</span>
              </li>
              <li>
                <span>AT-поле</span>
                <span>то, что держит форму</span>
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal className={styles.atWrap} delay={0.08}>
          <div
            className={styles.atPanel}
            ref={panelRef}
            onPointerMove={handleFieldMove}
            onPointerLeave={handleFieldLeave}
          >
            <div className={styles.atAmbient} aria-hidden="true" />
            <HexGrid className={styles.atBase} />
            <HexGrid className={styles.atGlow} />
            <div className={styles.atCopy}>
              <div className={styles.atTop}>
                <span>AT FIELD / АКТИВНО</span>
                <span>P-01</span>
              </div>
              <div>
                <p className={styles.atWord}>АТ-ПОЛЕ</p>
                <p className={styles.atHint}>
                  Граница между тобой и другим. Проведи курсором — поле
                  отзывается.
                </p>
              </div>
              <div className={styles.atBottom}>
                <span>ГРАНИЦА / 100%</span>
                <span>СИНХРОНИЗАЦИЯ / 94.0</span>
              </div>
            </div>
          </div>
        </Reveal>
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
            Оценка остаётся.
            <br />
            <span>Впечатление — тоже.</span>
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

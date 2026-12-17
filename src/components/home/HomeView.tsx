"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId } from "react";

import type { Title } from "@/content/types";
import { Deck } from "@/components/kit/deck/Deck";
import { useDeck } from "@/components/kit/deck/useDeck";
import { Reveal } from "@/components/kit/Reveal";
import { CoverCard } from "@/components/home/CoverCard";
import { cx } from "@/lib/cx";
import { EASE_OUT } from "@/lib/motion";
import styles from "./HomeView.module.scss";

type HomeViewProps = {
  titles: Title[];
};

const MARQUEE_WORDS = ["Смотрю", "Оцениваю", "Записываю", "Пересматриваю"];

const MANIFESTO = [
  {
    number: "01",
    title: "Один тайтл — один экспонат",
    text: "У Евангелиона — терминал и AT-поле, у Фрирен — тихая панорама и счёт лет. Общее только одно: с любого экспоната можно вернуться на полку.",
  },
  {
    number: "02",
    title: "Оценка — не приговор",
    text: "9,4 — это не место в топе, а подпись под личным впечатлением. Поэтому у каждой оценки есть текст, а не только цифра.",
  },
  {
    number: "03",
    title: "Колода общая, страницы — разные",
    text: "Слайдер один: движок, свайпы, клавиатура, доступность. Всё, что вокруг него, каждый экспонат придумывает сам.",
  },
];

function score(value: number) {
  return value.toFixed(1).replace(".", ",");
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function HomeView({ titles }: HomeViewProps) {
  const reduced = useReducedMotion();
  const deck = useDeck({ count: titles.length });
  const active = titles[deck.index] ?? titles[0];
  const sealId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  if (!active) return null;

  const exhibitsCount = titles.filter((title) => title.status === "exhibit").length;
  const average = score(
    titles.reduce((sum, title) => sum + title.rating.score, 0) / titles.length,
  );
  const infoTransition = reduced
    ? { duration: 0 }
    : { duration: 0.32, ease: EASE_OUT };

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link href="/" className={styles.brand} aria-label="Кадротека — на главную">
          <span className={styles.brandMark} aria-hidden="true" />
          <span>Кадротека</span>
        </Link>
        <p className={styles.topbarCenter}>Личный альбом аниме и манги</p>
        <p className={styles.topbarMeta}>Том I</p>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroGrid} aria-hidden="true" />

        <div className={styles.heroTop}>
          <p className={styles.kicker}>
            <span className={styles.kickerLine} aria-hidden="true" />
            {titles.length} историй · личный архив
          </p>

          <svg className={styles.seal} viewBox="0 0 160 160" aria-hidden="true">
            <defs>
              <path
                id={sealId}
                d="M 80,80 m -58,0 a 58,58 0 1,1 116,0 a 58,58 0 1,1 -116,0"
              />
            </defs>
            <circle
              cx="80"
              cy="80"
              r="78"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.24"
            />
            <circle
              cx="80"
              cy="80"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.18"
            />
            <text className={styles.sealText}>
              <textPath href={`#${sealId}`} startOffset="0">
                СМОТРЕНО · ОЦЕНЕНО · ЗАПИСАНО · ПЕРЕСМОТРЕНО ·
              </textPath>
            </text>
            <g
              stroke="currentColor"
              strokeWidth="3.6"
              strokeLinecap="round"
              fill="none"
            >
              <path d="M 80 60 V 100 M 60 80 H 100 M 66 66 L 94 94 M 94 66 L 66 94" />
            </g>
          </svg>
        </div>

        <h1 className={styles.masthead} aria-label="Кадротека">
          <span className={styles.mastheadClip}>
            <motion.span
              className={styles.mastheadWord}
              initial={reduced ? false : { y: "112%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.95, ease: EASE_OUT }}
            >
              КАДРО
            </motion.span>
          </span>
          <span className={cx(styles.mastheadClip, styles.mastheadOutline)}>
            <motion.span
              className={styles.mastheadWord}
              initial={reduced ? false : { y: "112%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.95, ease: EASE_OUT, delay: 0.08 }}
            >
              ТЕКА
            </motion.span>
          </span>
        </h1>

        <div className={styles.heroRow}>
          <Reveal className={styles.leadWrap} delay={0.12}>
            <p className={styles.heroLead}>
              Смотрю. Записываю. Пересматриваю.
              <span>
                Не каталог, а альбом впечатлений: у каждой истории — свой
                экспонат, своя палитра и своя механика.
              </span>
            </p>
          </Reveal>

          <dl className={styles.stats}>
            <div>
              <dt>Тайтлов</dt>
              <dd>{pad(titles.length)}</dd>
            </div>
            <div>
              <dt>Экспонатов</dt>
              <dd>{pad(exhibitsCount)}</dd>
            </div>
            <div>
              <dt>Средний балл</dt>
              <dd>{average}</dd>
            </div>
          </dl>
        </div>

        <p className={styles.heroScroll} aria-hidden="true">
          <span>↓</span> листай колоду
        </p>
      </section>

      <div className={styles.marquee} aria-hidden="true">
        <div className={styles.marqueeTrack}>
          {[0, 1].map((group) => (
            <div key={group} className={styles.marqueeGroup}>
              {Array.from({ length: 3 }).flatMap((_, copy) =>
                MARQUEE_WORDS.map((word) => (
                  <span
                    key={`${copy}-${word}`}
                    className={styles.marqueeItem}
                  >
                    {word}
                    <span className={styles.marqueeStar}>✳</span>
                  </span>
                )),
              )}
            </div>
          ))}
        </div>
      </div>

      <section className={styles.shelf} id="shelf" aria-labelledby="shelf-title">
        <div className={styles.eyebrow}>
          <span className={styles.eyebrowNum}>01</span>
          <span>Полка</span>
          <span className={styles.eyebrowRule} aria-hidden="true" />
          <span>
            {exhibitsCount} / {pad(titles.length)} собрано
          </span>
        </div>

        <div className={styles.shelfHead}>
          <h2 className={styles.shelfTitle} id="shelf-title">
            Витрина <span>впечатлений</span>
          </h2>
          <p className={styles.shelfHint}>
            Тяни колоду или жми ← →. Выбери историю — откроется её экспонат.
          </p>
        </div>

        <div className={styles.shelfLayout}>
          <div className={styles.stage}>
            <AnimatePresence>
              <motion.div
                key={`glow-${active.slug}`}
                className={styles.stageGlow}
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${active.theme.accent}66, transparent 62%)`,
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.6 }}
                aria-hidden="true"
              />
            </AnimatePresence>

            <AnimatePresence mode="popLayout">
              <motion.span
                key={`watermark-${active.slug}`}
                className={styles.stageWatermark}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.55 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.45 }}
                aria-hidden="true"
              >
                {pad(deck.index + 1)}
              </motion.span>
            </AnimatePresence>

            <Deck
              deck={deck}
              items={titles}
              getKey={(title) => title.slug}
              label="Полка тайтлов"
              className={styles.deck}
              effect="coverflow"
              slideWidth="clamp(246px, 62vw, 376px)"
              gap="clamp(16px, 2.4vw, 30px)"
              getAnnouncement={(_, item) =>
                `Тайтл ${deck.index + 1} из ${titles.length}: ${item.title}, оценка ${score(item.rating.score)} из 10.`
              }
              renderItem={(title, _index, cardActive) => (
                <CoverCard title={title} active={cardActive} />
              )}
            />

            <div className={styles.controls}>
              <div className={styles.arrows}>
                <button
                  type="button"
                  className={styles.arrow}
                  onClick={deck.prev}
                  disabled={!deck.canPrev}
                  aria-label="Предыдущий тайтл"
                >
                  <span aria-hidden="true">←</span>
                </button>
                <button
                  type="button"
                  className={styles.arrow}
                  onClick={deck.next}
                  disabled={!deck.canNext}
                  aria-label="Следующий тайтл"
                >
                  <span aria-hidden="true">→</span>
                </button>
              </div>

              <p className={styles.counter} aria-hidden="true">
                <span>{pad(deck.index + 1)}</span> / {pad(titles.length)}
              </p>

              <div className={styles.ticks}>
                {titles.map((title, index) => (
                  <button
                    key={title.slug}
                    type="button"
                    className={cx(
                      styles.tick,
                      index === deck.index && styles.tickActive,
                    )}
                    onClick={() => deck.goTo(index)}
                    aria-label={`Перейти к тайтлу ${index + 1}: ${title.title}`}
                    aria-current={index === deck.index ? "true" : undefined}
                  />
                ))}
              </div>
            </div>
          </div>

          <aside className={styles.info}>
            <div className={styles.infoMeta}>
              <span className={styles.infoIndex}>
                Тайтл {pad(deck.index + 1)} / {pad(titles.length)}
              </span>
              <span
                className={cx(
                  styles.status,
                  active.status === "exhibit"
                    ? styles.statusReady
                    : styles.statusSoon,
                )}
              >
                {active.status === "exhibit"
                  ? "экспонат собран"
                  : "в работе"}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.slug}
                className={styles.infoBody}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={infoTransition}
              >
                <p className={styles.infoOriginal}>
                  {active.original} · {active.year}
                </p>
                <h3 className={styles.infoTitle}>{active.title}</h3>

                <div className={styles.rating}>
                  <span className={styles.ratingValue}>
                    {score(active.rating.score)}
                  </span>
                  <span className={styles.ratingDenom}>/ 10</span>
                  <span className={styles.ratingLabel}>личная оценка</span>
                </div>
                <div className={styles.ratingBar} aria-hidden="true">
                  <motion.span
                    className={styles.ratingBarFill}
                    initial={{ width: reduced ? undefined : "0%" }}
                    animate={{ width: `${active.rating.score * 10}%` }}
                    transition={{ duration: reduced ? 0 : 0.7, ease: EASE_OUT }}
                  />
                </div>

                <p className={styles.infoLogline}>{active.logline}</p>

                <ul className={styles.tags} aria-label="Теги">
                  {active.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>

                <div className={styles.ctaRow}>
                  {active.status === "exhibit" ? (
                    <Link
                      href={`/title/${active.slug}`}
                      className={styles.cta}
                    >
                      Открыть экспонат
                      <span aria-hidden="true">↗</span>
                    </Link>
                  ) : (
                    <span className={styles.ctaDisabled}>
                      Экспонат в работе
                    </span>
                  )}
                  <span className={styles.infoFormat}>
                    {active.format} · {active.episodes}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </aside>
        </div>
      </section>

      <section className={styles.manifesto} aria-labelledby="manifesto-title">
        <div className={styles.eyebrow}>
          <span className={styles.eyebrowNum}>02</span>
          <span>Манифест</span>
          <span className={styles.eyebrowRule} aria-hidden="true" />
          <span>как это устроено</span>
        </div>

        <div className={styles.manifestoGrid}>
          <Reveal>
            <h2 className={styles.manifestoTitle} id="manifesto-title">
              Это не каталог.
              <br />
              Это способ помнить, <span>что ты чувствовал.</span>
            </h2>
          </Reveal>

          <div className={styles.manifestoNotes}>
            {MANIFESTO.map((item, index) => (
              <Reveal key={item.number} delay={0.08 * index} className={styles.note}>
                <span className={styles.noteNum}>{item.number}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <p className={styles.footerBrand}>
          Кадротека <span>Том I</span>
        </p>
        <p className={styles.footerNote}>
          Демо-альбом: данные и оценки вымышленные. Собрано на Next.js, Motion
          и Sass — без UI-китов.
        </p>
        <Link href="/title/evangelion" className={styles.footerLink}>
          Начать с Евангелиона <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </main>
  );
}

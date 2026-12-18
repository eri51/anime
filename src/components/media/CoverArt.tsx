"use client";

import type { CSSProperties } from "react";
import type { Title } from "@/content/types";
import { cx } from "@/lib/cx";
import { themeVars } from "@/lib/theme";
import styles from "./CoverArt.module.scss";

type CoverProps = {
  title: Title;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function splitTitle(value: string) {
  const [first, ...rest] = value.split(" ");
  return [first, rest.join(" ")];
}

function CoverMeta({ title, label }: { title: Title; label?: string }) {
  return (
    <div className={styles.coverMeta}>
      <span>{label ?? title.original}</span>
      <span>
        Exp. {pad(title.order)} — {title.year}
      </span>
    </div>
  );
}

function CoverFoot({ title, label }: { title: Title; label: string }) {
  return (
    <div className={styles.coverFoot}>
      <span>{label}</span>
      <span>{title.episodes}</span>
    </div>
  );
}

function EvaCover({ title }: CoverProps) {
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

function FrierenCover({ title }: CoverProps) {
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
          Exp. {pad(title.order)} — {title.year}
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

function SteinsCover({ title }: CoverProps) {
  return (
    <div
      className={cx(styles.poster, styles.steinsCover)}
      style={themeVars(title.theme)}
      aria-hidden="true"
    >
      <CoverMeta title={title} label="Phone Microwave / Lab 01" />
      <div className={styles.steinsBody}>
        <div className={styles.stPanel}>
          <div className={styles.stMeter}>
            <span>Divergence Meter</span>
            <span>β / 1.130426</span>
          </div>
          <p className={styles.stNumber}>1.048596</p>
          <p className={styles.stLine}>World line α — Steins;Gate</p>
          <div className={styles.stMeta}>
            <span>2011.07.28 12:42</span>
            <span>El Psy Kongroo</span>
          </div>
        </div>
        <div className={styles.stTitleBlock}>
          <p className={styles.stKicker}>{title.original}</p>
          <p className={styles.stTitle}>{title.title}</p>
        </div>
      </div>
      <CoverFoot title={title} label="время / выбор / цена" />
    </div>
  );
}

function AotCover({ title }: CoverProps) {
  const lines = splitTitle(title.title);

  return (
    <div
      className={cx(styles.poster, styles.aotCover)}
      style={themeVars(title.theme)}
      aria-hidden="true"
    >
      <CoverMeta title={title} />
      <div className={styles.aotField} />
      <div className={styles.aotBody}>
        <p className={styles.aotKicker}>За стеной</p>
        <p className={styles.aotTitle}>
          <span>{lines[0]}</span>
          <span>{lines[1]}</span>
        </p>
      </div>
      <CoverFoot title={title} label="стена / свобода / цена" />
    </div>
  );
}

function BebopCover({ title }: CoverProps) {
  const lines = splitTitle(title.title);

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

function MonsterCover({ title }: CoverProps) {
  const word = title.title.replace(/\s+/g, "").toUpperCase();

  return (
    <div
      className={cx(styles.poster, styles.monsterCover)}
      style={themeVars(title.theme)}
      aria-hidden="true"
    >
      <CoverMeta title={title} />
      <span className={styles.monsterMark}>{pad(title.order)}</span>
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

export function CoverArt({ title }: { title: Title }) {
  switch (title.motif) {
    case "eva":
      return <EvaCover title={title} />;
    case "frieren":
      return <FrierenCover title={title} />;
    case "steins":
      return <SteinsCover title={title} />;
    case "aot":
      return <AotCover title={title} />;
    case "bebop":
      return <BebopCover title={title} />;
    case "monster":
      return <MonsterCover title={title} />;
    default:
      return null;
  }
}

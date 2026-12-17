"use client";

import { useId } from "react";
import type { CoverMotif, TitleTheme } from "@/content/types";
import styles from "./CoverArt.module.scss";

type CoverProps = {
  theme: TitleTheme;
  ids: string;
};

const SVG_PROPS = {
  viewBox: "0 0 600 800",
  preserveAspectRatio: "xMidYMid slice",
  role: "presentation",
  "aria-hidden": true,
  focusable: "false",
} as const;

function hexPoints(cx: number, cy: number, radius: number): string {
  return Array.from({ length: 6 }, (_, step) => {
    const angle = (Math.PI / 180) * (60 * step - 90);
    return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(
      cy +
      radius * Math.sin(angle)
    ).toFixed(1)}`;
  }).join(" ");
}

function EvaCover({ theme: c, ids }: CoverProps) {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <linearGradient id={`${ids}-eva-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1c0b31" />
          <stop offset="0.55" stopColor={c.bg} />
          <stop offset="1" stopColor="#060309" />
        </linearGradient>
        <linearGradient id={`${ids}-eva-sun`} x1="0.2" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#ff8a43" />
          <stop offset="0.5" stopColor={c.accent} />
          <stop offset="1" stopColor="#8e1f1c" />
        </linearGradient>
        <linearGradient id={`${ids}-eva-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07030c" stopOpacity="0" />
          <stop offset="1" stopColor="#07030c" stopOpacity="0.95" />
        </linearGradient>
        <pattern
          id={`${ids}-eva-hazard`}
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="18" height="18" fill={c.accent2} />
          <rect width="9" height="18" fill="#120815" />
        </pattern>
        <pattern
          id={`${ids}-eva-grid`}
          width="75"
          height="75"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 75 0 L 0 0 0 75"
            fill="none"
            stroke={c.ink}
            strokeOpacity="0.09"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      <rect width="600" height="800" fill={`url(#${ids}-eva-bg)`} />
      <rect width="600" height="800" fill={`url(#${ids}-eva-grid)`} />

      <circle cx="430" cy="292" r="218" fill={`url(#${ids}-eva-sun)`} />
      <circle
        cx="430"
        cy="292"
        r="246"
        fill="none"
        stroke={c.ink}
        strokeOpacity="0.18"
        strokeDasharray="2 10"
      />

      <g fill="none" stroke={c.accent2}>
        <polygon
          points={hexPoints(430, 292, 195)}
          strokeWidth="2.4"
          strokeOpacity="0.8"
        />
        <polygon
          points={hexPoints(430, 292, 146)}
          strokeWidth="2"
          strokeOpacity="0.62"
        />
        <polygon
          points={hexPoints(430, 292, 98)}
          strokeWidth="1.6"
          strokeOpacity="0.7"
        />
        <path
          d="M 430 72 L 430 112 M 430 472 L 430 512 M 210 292 L 250 292 M 610 292 L 570 292"
          strokeWidth="2"
          strokeOpacity="0.6"
        />
      </g>
      <text
        x="430"
        y="328"
        textAnchor="middle"
        className={styles.display}
        fontSize="114"
        fontWeight="700"
        fill={c.accent2}
        opacity="0.92"
      >
        01
      </text>

      <rect x="130" y="548" width="430" height="1" fill={c.ink} opacity="0.25" />

      <g className={styles.mono} fill={c.ink} fontSize="13" letterSpacing="2.2">
        <text x="42" y="52" opacity="0.7">
          NERV / TOKYO-3
        </text>
        <text x="558" y="52" textAnchor="end" opacity="0.55">
          EXP. 01 — 1995
        </text>
      </g>
      <rect
        x="42"
        y="72"
        width="176"
        height="14"
        fill={`url(#${ids}-eva-hazard)`}
      />

      <rect x="0" y="520" width="600" height="280" fill={`url(#${ids}-eva-fade)`} />

      <text
        x="38"
        y="648"
        className={styles.mono}
        fontSize="22"
        letterSpacing="6.5"
        fill={c.accent2}
      >
        NEON GENESIS
      </text>
      <text
        x="34"
        y="724"
        className={styles.display}
        fontSize="89"
        fontWeight="700"
        letterSpacing="-1.4"
        fill={c.ink}
      >
        ЕВАНГЕЛИОН
      </text>
      <g className={styles.mono} fill={c.ink} fontSize="13" letterSpacing="1.8">
        <text x="40" y="762" opacity="0.65">
          МЕХА / ПСИХОЛОГИЯ / АПОКАЛИПСИС
        </text>
      </g>
    </svg>
  );
}

function FrierenCover({ theme: c, ids }: CoverProps) {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <linearGradient id={`${ids}-fri-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f1e4" />
          <stop offset="0.55" stopColor="#eee6d3" />
          <stop offset="1" stopColor="#dce2d0" />
        </linearGradient>
        <linearGradient id={`${ids}-fri-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d5f4c" />
          <stop offset="1" stopColor="#1c3228" />
        </linearGradient>
        <linearGradient id={`${ids}-fri-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.bg} stopOpacity="0" />
          <stop offset="1" stopColor={c.bg} stopOpacity="0.25" />
        </linearGradient>
      </defs>

      <rect width="600" height="800" fill={`url(#${ids}-fri-sky)`} />

      <circle cx="462" cy="208" r="92" fill="#e8d4a4" opacity="0.55" />
      <circle
        cx="462"
        cy="208"
        r="92"
        fill="none"
        stroke={c.accent}
        strokeWidth="2.2"
      />
      <circle
        cx="462"
        cy="208"
        r="112"
        fill="none"
        stroke={c.accent}
        strokeWidth="1"
        strokeDasharray="1 9"
        opacity="0.6"
      />

      <g fill={c.accent} opacity="0.6">
        <circle cx="388" cy="128" r="2.4" />
        <circle cx="516" cy="112" r="1.7" />
        <circle cx="544" cy="156" r="2.2" />
        <circle cx="370" cy="86" r="1.5" />
        <circle cx="428" cy="72" r="1.8" />
      </g>

      <g
        fill="none"
        stroke={c.ink}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.38"
      >
        <path d="M 112 162 Q 120 154 128 162 Q 136 154 144 162" />
        <path d="M 158 132 Q 165 126 172 132 Q 179 126 186 132" />
      </g>

      <g className={styles.mono} fontSize="13" fill={c.ink}>
        <text x="42" y="52" letterSpacing="2.2" opacity="0.66">
          SOUSOU NO FRIEREN
        </text>
        <text x="558" y="52" letterSpacing="2.2" textAnchor="end" opacity="0.6">
          EXP. 02 — 2023
        </text>
      </g>

      <text
        x="38"
        y="374"
        className={styles.serif}
        fontSize="142"
        fontWeight="700"
        letterSpacing="-4"
        fill={c.ink}
      >
        Фрирен
      </text>
      <text
        x="44"
        y="428"
        className={styles.serif}
        fontSize="29"
        fontStyle="italic"
        fill={c.accent}
      >
        провожающая в последний путь
      </text>
      <path
        d="M 44 456 H 238"
        stroke={c.accent}
        strokeWidth="1.5"
        opacity="0.65"
      />

      {/* Дальние холмы */}
      <path
        d="M 0 586 C 74 528 132 544 196 562 C 254 522 322 540 386 560 C 452 522 530 526 600 564 L 600 800 L 0 800 Z"
        fill="#b9c6b1"
        opacity="0.7"
      />
      {/* Средний план */}
      <path
        d="M 0 632 C 78 588 162 594 244 622 C 332 582 432 588 522 622 C 558 636 584 648 600 656 L 600 800 L 0 800 Z"
        fill="#86a189"
      />
      <path
        d="M 0 684 C 104 646 206 658 302 688 C 392 658 504 664 600 698 L 600 800 L 0 800 Z"
        fill="#486b57"
      />
      <path
        d="M 0 736 C 120 700 250 724 342 744 C 434 720 524 730 600 756 L 600 800 L 0 800 Z"
        fill={`url(#${ids}-fri-ground)`}
      />

      {/* Тропа */}
      <path
        d="M -30 806 C 72 760 148 744 228 722 C 282 708 314 688 338 664"
        fill="none"
        stroke="#d7c08b"
        strokeWidth="19"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M -30 806 C 72 760 148 744 228 722 C 282 708 314 688 338 664"
        fill="none"
        stroke="#f1e4c5"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Маленькие путники */}
      <g transform="translate(344 630) scale(0.9)">
        <path d="M 17 -22 L 22 28" stroke={c.accent} strokeWidth="2.2" />
        <circle cx="17" cy="-24" r="4.2" fill={c.accent} />
        <circle cx="0" cy="-19" r="9" fill="#f4f0e5" />
        <path d="M -11 0 C -7 -10 7 -10 11 0 L 14 28 L -14 28 Z" fill="#f1ecdf" />
        <path d="M -2 -9 L 0 18" stroke="#c9c1b0" strokeWidth="1.6" />
        <g transform="translate(38 2)">
          <circle cx="0" cy="-19" r="9" fill="#6f5696" />
          <path d="M -11 0 C -7 -10 7 -10 11 0 L 14 28 L -14 28 Z" fill="#2e2838" />
        </g>
        <g transform="translate(70 6)">
          <circle cx="0" cy="-19" r="9" fill="#b34e36" />
          <path d="M -14 0 C -9 -11 9 -11 14 0 L 18 28 L -18 28 Z" fill="#4a3a31" />
          <path d="M 14 -4 L 20 30" stroke="#d8c48e" strokeWidth="2.4" />
        </g>
      </g>

      {/* Цветы на переднем плане */}
      {[
        [70, 742, 1],
        [112, 764, 0.8],
        [170, 736, 0.7],
        [510, 752, 0.9],
        [542, 728, 0.75],
        [470, 772, 0.8],
        [258, 758, 0.7],
      ].map(([x, y, scale], index) => (
        <g key={index} transform={`translate(${x} ${y}) scale(${scale})`}>
          {[0, 90, 180, 270].map((angle) => (
            <ellipse
              key={angle}
              cx="0"
              cy="-7"
              rx="3.2"
              ry="6.2"
              fill="#f5f0e3"
              transform={`rotate(${angle})`}
            />
          ))}
          <circle r="2.8" fill={c.accent} />
        </g>
      ))}

      <rect x="0" y="600" width="600" height="200" fill={`url(#${ids}-fri-fade)`} />

      <g className={styles.mono} fontSize="13" fill={c.ink}>
        <text x="40" y="766" letterSpacing="2" opacity="0.78">
          ПУТЬ / ПАМЯТЬ / 100 ЛЕТ
        </text>
        <text x="560" y="766" textAnchor="end" letterSpacing="2" opacity="0.62">
          28 ЭПИЗОДОВ
        </text>
      </g>
    </svg>
  );
}

function SteinsCover({ theme: c, ids }: CoverProps) {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id={`${ids}-st-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={c.accent} stopOpacity="0.38" />
          <stop offset="0.55" stopColor={c.accent} stopOpacity="0.1" />
          <stop offset="1" stopColor={c.accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${ids}-st-screen`} cx="50%" cy="46%" r="70%">
          <stop offset="0" stopColor="#1d2a20" />
          <stop offset="0.55" stopColor="#0b1410" />
          <stop offset="1" stopColor="#060a08" />
        </radialGradient>
        <pattern
          id={`${ids}-st-scan`}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <rect width="4" height="1.4" fill={c.accent} opacity="0.22" />
        </pattern>
        <filter
          id={`${ids}-st-blur`}
          x="-40%"
          y="-40%"
          width="180%"
          height="180%"
        >
          <feGaussianBlur stdDeviation="7" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="600" height="800" fill="#050b08" />
      <circle cx="300" cy="360" r="310" fill={`url(#${ids}-st-glow)`} />

      <rect x="40" y="142" width="520" height="438" rx="26" fill="#0a110d" stroke={c.accent} strokeOpacity="0.4" strokeWidth="2" />
      <rect x="62" y="164" width="476" height="394" rx="14" fill={`url(#${ids}-st-screen)`} stroke={c.accent} strokeOpacity="0.28" />

      <g className={styles.mono} fill={c.accent} fontSize="13" letterSpacing="2">
        <text x="84" y="198" opacity="0.75">
          DIVERGENCE METER
        </text>
        <text x="516" y="198" textAnchor="end" opacity="0.55">
          β / 1.130426
        </text>
      </g>

      <text
        x="300"
        y="356"
        textAnchor="middle"
        className={styles.mono}
        fontSize="76"
        fontWeight="700"
        letterSpacing="-2"
        fill={c.accent}
        filter={`url(#${ids}-st-blur)`}
      >
        1.048596
      </text>
      <g
        className={styles.mono}
        fill={c.accent2}
        fontSize="14"
        letterSpacing="2.4"
      >
        <text x="300" y="396" textAnchor="middle" opacity="0.9">
          WORLD LINE α — STEINS;GATE
        </text>
        <text x="300" y="426" textAnchor="middle" opacity="0.55">
          2011.07.28 12:42
        </text>
      </g>

      <g opacity="0.9">
        <path
          d="M 86 506 H 514"
          stroke={c.accent}
          strokeWidth="1"
          opacity="0.3"
        />
        {[18, 34, 12, 48, 26, 64, 38, 20, 56, 30, 44, 16, 36, 24, 52, 14].map(
          (height, index) => (
            <rect
              key={index}
              x={92 + index * 26}
              y={504 - height}
              width="11"
              height={height}
              fill={index % 3 === 0 ? c.accent2 : c.accent}
              opacity={index % 3 === 0 ? 0.7 : 0.45}
            />
          ),
        )}
      </g>

      <text
        x="84"
        y="544"
        className={styles.mono}
        fontSize="12"
        letterSpacing="2"
        fill={c.accent}
        opacity="0.55"
      >
        EL PSY KONGROO
      </text>

      <rect width="600" height="800" fill={`url(#${ids}-st-scan)`} opacity="0.5" />

      <g className={styles.mono} fill={c.ink} fontSize="13" letterSpacing="2.2">
        <text x="42" y="78" opacity="0.66">
          PHONE MICROWAVE / LAB 01
        </text>
        <text x="558" y="78" textAnchor="end" opacity="0.5">
          EXP. 03 — 2011
        </text>
      </g>

      <text
        x="40"
        y="650"
        className={styles.mono}
        fontSize="21"
        letterSpacing="6"
        fill={c.accent2}
      >
        STEINS;GATE
      </text>
      <g className={styles.display} fontSize="70" fontWeight="700" letterSpacing="-1.2">
        <text x="43" y="725" fill={c.accent2} opacity="0.8">
          ВРАТА ШТЕЙНА
        </text>
        <text x="37" y="719" fill={c.accent} opacity="0.75">
          ВРАТА ШТЕЙНА
        </text>
        <text x="40" y="722" fill={c.ink}>
          ВРАТА ШТЕЙНА
        </text>
      </g>
      <g className={styles.mono} fill={c.ink} fontSize="12.5" letterSpacing="1.8">
        <text x="42" y="762" opacity="0.6">
          ВРЕМЯ / ВЫБОР / ЦЕНА
        </text>
        <text x="558" y="762" textAnchor="end" opacity="0.55">
          24 ЭПИЗОДА
        </text>
      </g>
    </svg>
  );
}

function AotCover({ theme: c, ids }: CoverProps) {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <linearGradient id={`${ids}-aot-sky`} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#351413" />
          <stop offset="0.55" stopColor="#1a0c0c" />
          <stop offset="1" stopColor="#0d0707" />
        </linearGradient>
        <linearGradient id={`${ids}-aot-wall`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#3a201b" />
          <stop offset="1" stopColor="#1b0f0e" />
        </linearGradient>
        <radialGradient id={`${ids}-aot-gate`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ff8a3c" stopOpacity="0.9" />
          <stop offset="0.35" stopColor={c.accent} stopOpacity="0.55" />
          <stop offset="1" stopColor={c.accent} stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`${ids}-aot-brick`}
          width="96"
          height="48"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 0 0 H 96 M 0 24 H 96 M 0 0 V 24 M 48 0 V 24 M 24 24 V 48 M 72 24 V 48"
            fill="none"
            stroke={c.ink}
            strokeOpacity="0.16"
            strokeWidth="1.5"
          />
        </pattern>
        <linearGradient id={`${ids}-aot-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c0606" stopOpacity="0" />
          <stop offset="1" stopColor="#0c0606" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      <rect width="600" height="800" fill={`url(#${ids}-aot-sky)`} />

      {/* Огненный диск */}
      <circle cx="500" cy="168" r="118" fill={c.accent} opacity="0.9" />
      <circle
        cx="500"
        cy="168"
        r="148"
        fill="none"
        stroke={c.accent2}
        strokeWidth="1.5"
        strokeDasharray="2 9"
        opacity="0.55"
      />

      <g className={styles.mono} fill={c.ink} fontSize="13" letterSpacing="2.2">
        <text x="42" y="54" opacity="0.66">
          SHINGEKI NO KYOJIN
        </text>
        <text x="558" y="54" textAnchor="end" opacity="0.5">
          EXP. 04 — 2013
        </text>
      </g>

      <g className={styles.display} fill={c.ink} fontWeight="700" letterSpacing="-2">
        <text x="34" y="184" fontSize="132">
          АТАКА
        </text>
        <text x="34" y="294" fontSize="132">
          ТИТАНОВ
        </text>
      </g>
      <rect x="36" y="316" width="130" height="12" fill={`url(#${ids}-aot-brick)`} />
      <text
        x="36"
        y="358"
        className={styles.mono}
        fill={c.accent2}
        fontSize="13"
        letterSpacing="3.2"
      >
        ЗА СТЕНОЙ
      </text>

      {/* Стена */}
      <g>
        <rect x="-30" y="386" width="660" height="420" fill={`url(#${ids}-aot-wall)`} />
        <rect x="-30" y="386" width="660" height="420" fill={`url(#${ids}-aot-brick)`} />
        {/* Зубцы стены */}
        {Array.from({ length: 12 }, (_, index) => (
          <rect
            key={index}
            x={-24 + index * 56 + (index % 2 === 0 ? 0 : 8)}
            y="368"
            width="34"
            height="20"
            fill="#2c1815"
          />
        ))}
        <rect x="-30" y="386" width="660" height="3" fill={c.ink} opacity="0.22" />
        {/* Тени на стене */}
        <rect x="-30" y="386" width="150" height="420" fill="#0b0606" opacity="0.22" />
        <rect x="440" y="386" width="190" height="420" fill="#0b0606" opacity="0.2" />
        <path d="M 210 386 L 150 806" stroke="#0b0606" strokeWidth="24" opacity="0.18" />

        {/* Ворота */}
        <ellipse cx="308" cy="690" rx="125" ry="150" fill={`url(#${ids}-aot-gate)`} />
        <path
          d="M 258 810 L 258 704 C 258 658 358 658 358 704 L 358 810 Z"
          fill="#080505"
          stroke={c.ink}
          strokeOpacity="0.25"
          strokeWidth="2"
        />
        <path
          d="M 258 722 C 258 676 358 676 358 722"
          fill="none"
          stroke={c.accent}
          strokeWidth="2.5"
          opacity="0.7"
        />
        {/* Маленькая фигура на стене */}
        <g transform="translate(116 372)">
          <circle cx="0" cy="-18" r="5" fill="#0d0808" />
          <path d="M -7 -12 L 7 -12 L 10 16 L -10 16 Z" fill="#0d0808" />
          <path d="M 7 -10 L 22 6 L 18 12 L 4 0 Z" fill="#0d0808" />
        </g>
      </g>

      <rect x="0" y="610" width="600" height="190" fill={`url(#${ids}-aot-fade)`} />

      <g className={styles.mono} fill={c.ink} fontSize="13" letterSpacing="2">
        <text x="40" y="760" opacity="0.78">
          СТЕНА / СВОБОДА / ЦЕНА
        </text>
        <text x="560" y="760" textAnchor="end" opacity="0.6">
          89 ЭПИЗОДОВ
        </text>
      </g>
    </svg>
  );
}

function BebopCover({ theme: c, ids }: CoverProps) {
  const stars: Array<[number, number, number, number]> = [
    [42, 92, 1.8, 0.8],
    [86, 150, 1.2, 0.55],
    [150, 74, 2.2, 0.9],
    [212, 132, 1.3, 0.6],
    [264, 84, 1.7, 0.8],
    [66, 246, 1.2, 0.5],
    [130, 310, 1.6, 0.7],
    [40, 436, 1.4, 0.55],
    [188, 448, 1.1, 0.5],
    [286, 382, 1.3, 0.45],
    [332, 306, 1.5, 0.6],
    [562, 92, 1.7, 0.75],
    [520, 402, 1.2, 0.5],
    [542, 588, 1.6, 0.65],
    [80, 592, 1.2, 0.45],
    [238, 548, 1.1, 0.4],
    [474, 674, 1.4, 0.55],
    [560, 752, 1.2, 0.5],
    [34, 696, 1.6, 0.6],
  ];

  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id={`${ids}-bb-bg`} cx="72%" cy="36%" r="85%">
          <stop offset="0" stopColor="#153451" />
          <stop offset="0.55" stopColor={c.bg} />
          <stop offset="1" stopColor="#040d17" />
        </radialGradient>
        <radialGradient id={`${ids}-bb-disc`} cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffd36b" />
          <stop offset="0.55" stopColor={c.accent} />
          <stop offset="1" stopColor="#c9861f" />
        </radialGradient>
        <linearGradient id={`${ids}-bb-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#061320" stopOpacity="0" />
          <stop offset="1" stopColor="#061320" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      <rect width="600" height="800" fill={`url(#${ids}-bb-bg)`} />

      {stars.map(([x, y, r, opacity], index) => (
        <circle key={index} cx={x} cy={y} r={r} fill={c.ink} opacity={opacity} />
      ))}

      <g
        fill="none"
        stroke={c.ink}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.55"
      >
        <path d="M 242 188 H 260 M 251 179 V 197" />
        <path d="M 128 384 H 142 M 135 377 V 391" />
        <path d="M 512 636 H 526 M 519 629 V 643" />
      </g>

      {/* Диск-солнце */}
      <circle cx="452" cy="314" r="224" fill={`url(#${ids}-bb-disc)`} />
      <g fill="none" stroke="#0c2236" opacity="0.32">
        <circle cx="452" cy="314" r="196" strokeWidth="1.6" />
        <circle cx="452" cy="314" r="172" strokeWidth="1.2" />
        <circle cx="452" cy="314" r="148" strokeWidth="1.6" />
        <circle cx="452" cy="314" r="122" strokeWidth="1.1" />
        <circle cx="452" cy="314" r="98" strokeWidth="1.4" />
      </g>
      <circle cx="452" cy="314" r="62" fill="#0b1c2d" opacity="0.9" />
      <circle cx="452" cy="314" r="24" fill={c.accent2} />
      <circle cx="452" cy="314" r="8" fill="#061320" />

      {/* Красный след кометы */}
      <path
        d="M 286 506 C 344 472 404 452 466 440"
        fill="none"
        stroke={c.accent2}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.85"
      />
      <circle cx="476" cy="437" r="7" fill={c.accent2} />

      <g className={styles.mono} fill={c.ink} fontSize="13" letterSpacing="2.2">
        <text x="42" y="54" opacity="0.7">
          SEE YOU SPACE COWBOY...
        </text>
        <text x="558" y="54" textAnchor="end" opacity="0.5">
          EXP. 05 — 1998
        </text>
      </g>

      <rect x="0" y="510" width="600" height="290" fill={`url(#${ids}-bb-fade)`} />

      <g className={styles.display} fill={c.ink} fontWeight="700" letterSpacing="-2">
        <text x="32" y="554" fontSize="126">
          КОВБОЙ
        </text>
        <text x="32" y="668" fontSize="126">
          БИБОП
        </text>
      </g>
      <path
        d="M 38 692 H 292"
        stroke={c.accent}
        strokeWidth="2"
        opacity="0.7"
      />
      <g className={styles.mono} fill={c.ink} fontSize="12.5" letterSpacing="1.8">
        <text x="40" y="762" opacity="0.72">
          3, 2, 1, LET&apos;S JAM
        </text>
        <text x="560" y="762" textAnchor="end" opacity="0.6">
          ДЖАЗ / КОСМОС / УХОД
        </text>
      </g>
    </svg>
  );
}

function MonsterCover({ theme: c, ids }: CoverProps) {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <pattern
          id={`${ids}-mon-dots`}
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(22)"
        >
          <circle cx="3" cy="3" r="2.1" fill={c.ink} />
        </pattern>
        <linearGradient id={`${ids}-mon-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.bg} stopOpacity="0" />
          <stop offset="1" stopColor="#dfdacd" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      <rect width="600" height="800" fill="#e9e5da" />

      <g className={styles.mono} fill={c.ink} fontSize="13" letterSpacing="2.2">
        <text x="40" y="52" opacity="0.66">
          ДОСЬЕ / 511-KINDERHEIM
        </text>
        <text x="560" y="52" textAnchor="end" opacity="0.55">
          EXP. 06 — 2004
        </text>
      </g>

      {/* Полутоновый «глаз» */}
      <g transform="translate(430 240)">
        <circle r="164" fill={`url(#${ids}-mon-dots)`} />
        <circle
          r="164"
          fill="none"
          stroke={c.ink}
          strokeWidth="2"
          opacity="0.38"
        />
        <circle r="94" fill="#e9e5da" opacity="0.55" />
        <ellipse cx="0" cy="0" rx="26" ry="92" fill={c.ink} />
        <ellipse cx="0" cy="0" rx="10" ry="46" fill={c.accent} />
        <circle cx="42" cy="-58" r="14" fill="#f8f5ee" />
      </g>

      <path d="M 38 326 H 246" stroke={c.accent} strokeWidth="2.4" />
      <rect x="246" y="320" width="12" height="12" fill={c.accent} />

      <g className={styles.serif} fill={c.ink} fontWeight="700" letterSpacing="-5">
        <text x="30" y="486" fontSize="188">
          МОН
        </text>
        <text x="30" y="650" fontSize="188">
          СТР
        </text>
      </g>

      <rect x="0" y="640" width="600" height="160" fill={`url(#${ids}-mon-fade)`} />

      <g className={styles.mono} fill={c.ink} fontSize="12.5" letterSpacing="1.8">
        <text x="40" y="752" opacity="0.72">
          ДОКТОР ТЕНМА / ПОИСК / ЕВРОПА
        </text>
        <text x="560" y="752" textAnchor="end" opacity="0.6">
          74 ЭПИЗОДА
        </text>
      </g>
    </svg>
  );
}

export function CoverArt({ motif, theme }: { motif: CoverMotif; theme: TitleTheme }) {
  const ids = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const props = { theme, ids };

  switch (motif) {
    case "eva":
      return <EvaCover {...props} />;
    case "frieren":
      return <FrierenCover {...props} />;
    case "steins":
      return <SteinsCover {...props} />;
    case "aot":
      return <AotCover {...props} />;
    case "bebop":
      return <BebopCover {...props} />;
    case "monster":
      return <MonsterCover {...props} />;
    default:
      return null;
  }
}

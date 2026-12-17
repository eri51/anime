"use client";

import { useId } from "react";

export type LandscapePalette = {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  sun: string;
  sunGlow: string;
  far: string;
  mid: string;
  near: string;
  foreground: string;
  path: string;
  pathLight: string;
  grass: string;
  flower: string;
  flowerCenter: string;
  stars?: string;
};

type FrierenLandscapeProps = {
  palette: LandscapePalette;
  showFigures?: boolean;
  stars?: boolean;
  className?: string;
};

const STARS: Array<[number, number, number, number]> = [
  [110, 86, 1.8, 0.75],
  [238, 148, 1.3, 0.55],
  [316, 72, 2.1, 0.7],
  [432, 132, 1.5, 0.5],
  [512, 64, 1.2, 0.6],
  [604, 168, 1.8, 0.5],
  [690, 96, 1.4, 0.7],
  [760, 202, 1.4, 0.45],
  [852, 70, 2, 0.7],
  [964, 152, 1.3, 0.55],
  [1280, 88, 2, 0.75],
  [1364, 162, 1.5, 0.6],
  [1330, 318, 1.4, 0.5],
  [1420, 386, 1.8, 0.45],
  [970, 322, 1.2, 0.5],
  [872, 252, 1.6, 0.55],
  [684, 276, 1.2, 0.45],
  [582, 344, 1.7, 0.55],
  [478, 258, 1.2, 0.5],
  [372, 326, 1.6, 0.45],
  [286, 240, 1.3, 0.55],
  [190, 328, 1.5, 0.5],
  [64, 264, 1.4, 0.5],
  [1288, 232, 1.2, 0.4],
];

const FLOWERS: Array<[number, number, number]> = [
  [98, 856, 1],
  [198, 838, 0.8],
  [310, 868, 0.9],
  [470, 840, 0.72],
  [610, 862, 0.86],
  [760, 846, 0.7],
  [940, 866, 0.9],
  [1084, 838, 0.78],
  [1212, 866, 0.86],
  [1350, 842, 0.74],
  [1412, 862, 0.6],
  [388, 884, 0.6],
];

const GRASS: Array<[number, number, number, number]> = [
  [44, 900, 78, 838],
  [132, 900, 174, 856],
  [250, 900, 286, 844],
  [360, 900, 392, 860],
  [530, 900, 566, 850],
  [654, 900, 688, 858],
  [820, 900, 846, 850],
  [1000, 900, 1038, 858],
  [1140, 900, 1172, 848],
  [1276, 900, 1310, 852],
  [1388, 900, 1420, 842],
];

const BIRDS: Array<[number, number, number]> = [
  [596, 196, 1],
  [638, 176, 0.82],
  [684, 200, 0.68],
  [544, 232, 0.58],
];

export function FrierenLandscape({
  palette,
  showFigures = true,
  stars = false,
  className,
}: FrierenLandscapeProps) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <svg
      className={className}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.skyTop} />
          <stop offset="0.55" stopColor={palette.skyMid} />
          <stop offset="1" stopColor={palette.skyBottom} />
        </linearGradient>
      </defs>

      <rect width="1440" height="900" fill={`url(#${id}-sky)`} />

      {stars
        ? STARS.map(([x, y, r, opacity], index) => (
            <circle
              key={index}
              cx={x}
              cy={y}
              r={r}
              fill={palette.stars ?? "#f5efe0"}
              opacity={opacity}
            />
          ))
        : null}

      {/* Солнце или луна */}
      <circle cx="1120" cy="252" r="168" fill={palette.sunGlow} opacity="0.3" />
      <circle cx="1120" cy="252" r="108" fill={palette.sun} />
      <circle
        cx="1120"
        cy="252"
        r="142"
        fill="none"
        stroke={palette.sun}
        strokeWidth="1.6"
        strokeOpacity="0.45"
      />
      <circle
        cx="1120"
        cy="252"
        r="190"
        fill="none"
        stroke={palette.sun}
        strokeWidth="1"
        strokeDasharray="1 11"
        strokeOpacity="0.45"
      />

      <g
        fill="none"
        stroke={palette.mid}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.55"
      >
        {BIRDS.map(([x, y, scale], index) => (
          <g key={index} transform={`translate(${x} ${y}) scale(${scale})`}>
            <path d="M -17 5 Q -8 -5 0 4 Q 8 -5 17 5" />
          </g>
        ))}
      </g>

      {/* Дальние холмы */}
      <path
        d="M 0 520 C 140 430 260 460 380 490 C 500 440 640 450 760 485 C 900 430 1060 440 1180 490 C 1280 460 1370 470 1440 500 L 1440 900 L 0 900 Z"
        fill={palette.far}
        opacity="0.78"
      />
      <path
        d="M 0 600 C 180 520 340 540 520 575 C 680 530 860 540 1010 580 C 1150 545 1300 560 1440 590 L 1440 900 L 0 900 Z"
        fill={palette.mid}
      />
      <path
        d="M 0 675 C 200 640 380 655 560 690 C 760 650 980 660 1160 700 C 1280 675 1380 685 1440 700 L 1440 900 L 0 900 Z"
        fill={palette.near}
      />
      <path
        d="M 0 760 C 240 720 460 748 660 772 C 880 742 1120 755 1440 790 L 1440 900 L 0 900 Z"
        fill={palette.foreground}
      />

      {/* Тропа */}
      <path
        d="M -40 920 C 180 840 380 812 560 790 C 680 776 740 750 776 712"
        fill="none"
        stroke={palette.path}
        strokeWidth="30"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M -40 920 C 180 840 380 812 560 790 C 680 776 740 750 776 712"
        fill="none"
        stroke={palette.pathLight}
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Дымка у горизонта */}
      <ellipse
        cx="820"
        cy="704"
        rx="210"
        ry="40"
        fill={palette.sunGlow}
        opacity="0.22"
      />

      {showFigures ? (
        <g transform="translate(760 672) scale(1.15)">
          {/* Фрирен */}
          <g>
            <ellipse cx="0" cy="30" rx="20" ry="5" fill="#0c1210" opacity="0.25" />
            <path
              d="M 18 -52 L 24 28"
              stroke={palette.pathLight}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="17.5" cy="-54" r="4.2" fill={palette.flowerCenter} />
            <path
              d="M -8 -38 C -11 -26 -11 -10 -7 24 L 7 24 C 11 -10 11 -26 8 -38 Z"
              fill="#f2eee3"
            />
            <circle cx="0" cy="-40" r="12" fill="#f4f0e5" />
            <path
              d="M -14 0 C -9 -15 9 -15 14 0 L 18 30 L -18 30 Z"
              fill="#f1ecdf"
            />
            <path d="M 0 -13 L 2 24" stroke="#c9c1b0" strokeWidth="1.6" opacity="0.7" />
            <path
              d="M -9 -7 C -4 -3 4 -3 9 -7"
              stroke={palette.flowerCenter}
              strokeWidth="2"
              fill="none"
              opacity="0.75"
            />
          </g>

          {/* Ферн */}
          <g transform="translate(44 4)">
            <ellipse cx="0" cy="28" rx="18" ry="4.5" fill="#0c1210" opacity="0.25" />
            <path
              d="M -7 -38 C -12 -22 -12 -2 -8 26 L 8 26 C 12 -2 12 -22 7 -38 Z"
              fill="#6b4f92"
            />
            <circle cx="0" cy="-40" r="11.5" fill="#6b4f92" />
            <path
              d="M -13 0 C -8 -14 8 -14 13 0 L 17 30 L -17 30 Z"
              fill="#2c2636"
            />
            <path d="M -7 -36 C -11 -18 -10 -2 -8 16" stroke="#8f73b6" strokeWidth="2" fill="none" opacity="0.6" />
            <path d="M 0 -8 L 0 22" stroke="#c7bfae" strokeWidth="1.4" opacity="0.5" />
          </g>

          {/* Штарк */}
          <g transform="translate(86 8)">
            <ellipse cx="0" cy="28" rx="21" ry="5" fill="#0c1210" opacity="0.25" />
            <circle cx="0" cy="-40" r="11.5" fill="#b94c36" />
            <path
              d="M -7 -48 L -13 -58 L -3 -51 Z M 2 -51 L 8 -60 L 9 -49 Z M 8 -45 L 18 -50 L 12 -38 Z"
              fill="#b94c36"
            />
            <path
              d="M -16 0 C -10 -15 10 -15 16 0 L 21 30 L -21 30 Z"
              fill="#4e3a31"
            />
            <path
              d="M 15 -6 L 23 32"
              stroke={palette.flowerCenter}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path d="M 23 -6 L 23 8" stroke={palette.pathLight} strokeWidth="3" />
            <path d="M -12 4 L 12 4" stroke="#2a1d18" strokeWidth="3" opacity="0.45" />
          </g>
        </g>
      ) : null}

      {/* Трава */}
      <g
        fill="none"
        stroke={palette.grass}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.45"
      >
        {GRASS.map(([x1, y1, x2, y2], index) => (
          <path key={index} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 - 8} ${(y1 + y2) / 2} ${x2} ${y2}`} />
        ))}
      </g>

      {/* Цветы */}
      {FLOWERS.map(([x, y, scale], index) => (
        <g key={index} transform={`translate(${x} ${y}) scale(${scale})`}>
          <path
            d={`M 0 0 C -1 12 -4 22 -2 32`}
            fill="none"
            stroke={palette.grass}
            strokeWidth="2"
            opacity="0.55"
          />
          {[0, 90, 180, 270].map((angle) => (
            <ellipse
              key={angle}
              cx="0"
              cy="-8"
              rx="3.4"
              ry="6.6"
              fill={palette.flower}
              transform={`rotate(${angle})`}
            />
          ))}
          <circle r="3" fill={palette.flowerCenter} />
        </g>
      ))}
    </svg>
  );
}

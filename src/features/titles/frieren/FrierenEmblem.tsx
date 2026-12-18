const CREAM = "#f2ecdf";
const GOLD = "#c7a15a";

export type FrierenEmblemVariant = "moon" | "star" | "sun";

function Frame() {
  return (
    <g fill="none" stroke="currentColor" strokeLinecap="round">
      <circle cx="160" cy="160" r="134" strokeWidth="1.4" strokeOpacity="0.3" />
      <circle
        cx="160"
        cy="160"
        r="121"
        strokeWidth="1.1"
        strokeOpacity="0.18"
        strokeDasharray="1 8"
      />
      <path
        d="M 160 10 V 28 M 160 292 V 310 M 10 160 H 28 M 292 160 H 310"
        strokeWidth="1.3"
        strokeOpacity="0.45"
      />
      {[45, 135, 225, 315].map((angle) => {
        const radians = (angle * Math.PI) / 180;
        return (
          <circle
            key={angle}
            cx={160 + Math.cos(radians) * 134}
            cy={160 + Math.sin(radians) * 134}
            r="2.1"
            fill={GOLD}
            stroke="none"
            opacity="0.8"
          />
        );
      })}
    </g>
  );
}

/** Полумесяц и цветок — знак Фрирен: память и дорога. */
function MoonEmblem() {
  return (
    <>
      <Frame />
      <circle
        cx="160"
        cy="160"
        r="96"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.2"
      />

      <path
        d="M 118 118 a 58 58 0 1 0 116 0 a 58 58 0 1 0 -116 0 Z M 145 102 a 51 51 0 1 0 102 0 a 51 51 0 1 0 -102 0 Z"
        fill="currentColor"
        fillRule="evenodd"
        opacity="0.9"
      />

      <g fill={CREAM}>
        <circle cx="238" cy="70" r="2.8" />
        <circle cx="258" cy="98" r="1.5" opacity="0.7" />
        <circle cx="72" cy="96" r="1.7" opacity="0.65" />
        <circle cx="238" cy="236" r="1.8" opacity="0.65" />
      </g>
      <path
        d="M 72 204 l 4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z"
        fill={GOLD}
        opacity="0.9"
      />

      <g transform="translate(126 210)">
        <path
          d="M 0 8 C -8 28 -10 46 -2 60"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M 0 36 C -18 28 -28 32 -34 42 C -22 46 -10 44 0 36 Z"
          fill="currentColor"
          opacity="0.28"
        />
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse
            key={angle}
            cx="0"
            cy="-32"
            rx="12"
            ry="20"
            fill={CREAM}
            transform={`rotate(${angle})`}
          />
        ))}
        <circle r="8" fill={GOLD} />
        <circle r="3.5" fill={CREAM} opacity="0.7" />
      </g>
    </>
  );
}

/** Звезда и орбита — знак Ферн: магия и упрямая точность. */
function StarEmblem() {
  return (
    <>
      <Frame />
      <g transform="rotate(-28 160 160)">
        <ellipse
          cx="160"
          cy="160"
          rx="120"
          ry="46"
          fill="none"
          stroke={GOLD}
          strokeWidth="1.2"
          opacity="0.55"
        />
        <circle cx="280" cy="160" r="4" fill={CREAM} />
        <circle cx="40" cy="160" r="2.2" fill={GOLD} />
      </g>

      <rect
        x="76"
        y="76"
        width="168"
        height="168"
        fill="none"
        stroke={GOLD}
        strokeWidth="1.1"
        opacity="0.4"
        transform="rotate(45 160 160)"
      />

      <path
        d="M 160 48 L 184 136 L 272 160 L 184 184 L 160 272 L 136 184 L 48 160 L 136 136 Z"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle
        cx="160"
        cy="160"
        r="76"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.25"
      />
      <circle
        cx="160"
        cy="160"
        r="24"
        fill="none"
        stroke={GOLD}
        strokeWidth="1.3"
      />
      <circle cx="160" cy="160" r="9" fill="currentColor" />
      <circle cx="160" cy="160" r="3.2" fill={CREAM} />

      <g fill={CREAM}>
        <circle cx="250" cy="64" r="2.2" />
        <circle cx="62" cy="238" r="1.6" opacity="0.7" />
        <circle cx="82" cy="82" r="1.3" opacity="0.6" />
      </g>
      <path
        d="M 248 220 l 3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3 z"
        fill={GOLD}
      />
    </>
  );
}

/** Солнце над холмами — знак Штарка: страх и честность. */
function SunEmblem() {
  return (
    <>
      <Frame />
      <g transform="translate(160 160)">
        {Array.from({ length: 16 }, (_, index) => {
          const angle = (index * Math.PI) / 8;
          const major = index % 2 === 0;
          const inner = major ? 72 : 84;
          const outer = major ? 112 : 100;
          return (
            <line
              key={index}
              x1={Math.cos(angle) * inner}
              y1={Math.sin(angle) * inner}
              x2={Math.cos(angle) * outer}
              y2={Math.sin(angle) * outer}
              stroke="currentColor"
              strokeWidth={major ? 2.4 : 1.4}
              strokeOpacity={major ? 0.85 : 0.45}
              strokeLinecap="round"
            />
          );
        })}
        <circle
          r="58"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <circle r="34" fill="currentColor" fillOpacity="0.5" />
        <circle r="11" fill={CREAM} />
      </g>

      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path
          d="M 66 228 C 100 208 132 220 160 230 C 190 212 226 216 254 232"
          strokeWidth="1.6"
          opacity="0.5"
        />
        <path
          d="M 88 248 C 118 234 140 242 160 250 C 184 236 212 240 234 252"
          strokeWidth="1.3"
          opacity="0.32"
        />
      </g>

      <g fill={CREAM}>
        <circle cx="74" cy="88" r="2" />
        <circle cx="244" cy="96" r="1.5" opacity="0.6" />
        <circle cx="232" cy="60" r="1.1" opacity="0.5" />
      </g>
    </>
  );
}

export function FrierenEmblem({
  variant,
  className,
}: {
  variant: FrierenEmblemVariant;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 320"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {variant === "moon" && <MoonEmblem />}
      {variant === "star" && <StarEmblem />}
      {variant === "sun" && <SunEmblem />}
    </svg>
  );
}

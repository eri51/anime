export type EvaSignalVariant = "shinji" | "asuka" | "rei" | "misato" | "kaworu";

function hexPoints(radius: number) {
  return Array.from({ length: 6 }, (_, step) => {
    const angle = (Math.PI / 180) * (60 * step - 90);
    return `${(160 + radius * Math.cos(angle)).toFixed(1)},${(
      160 +
      radius * Math.sin(angle)
    ).toFixed(1)}`;
  }).join(" ");
}

function Frame() {
  return (
    <g fill="none" stroke="currentColor" strokeLinecap="round">
      <circle cx="160" cy="160" r="134" strokeWidth="1.3" strokeOpacity="0.26" />
      {Array.from({ length: 24 }, (_, index) => {
        const angle = (index * 15 * Math.PI) / 180;
        const major = index % 3 === 0;
        const inner = major ? 123 : 127;
        const outer = 131;
        return (
          <line
            key={index}
            x1={160 + Math.cos(angle) * inner}
            y1={160 + Math.sin(angle) * inner}
            x2={160 + Math.cos(angle) * outer}
            y2={160 + Math.sin(angle) * outer}
            strokeWidth={major ? 1.3 : 0.9}
            strokeOpacity={major ? 0.42 : 0.24}
          />
        );
      })}
      <path
        d="M 34 56 V 34 H 56 M 286 56 V 34 H 264 M 34 264 V 286 H 56 M 286 264 V 286 H 264"
        strokeWidth="1.2"
        strokeOpacity="0.28"
      />
    </g>
  );
}

/** Синдзи: AT-поле и неровный сигнал синхронизации. */
function ShinjiSignal() {
  return (
    <>
      <Frame />
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points={hexPoints(108)} strokeWidth="1.8" strokeOpacity="0.62" />
        <polygon points={hexPoints(82)} strokeWidth="1.2" strokeOpacity="0.4" />
        <polygon points={hexPoints(56)} strokeWidth="1" strokeOpacity="0.28" />
        <path d="M 48 160 H 270" strokeOpacity="0.2" strokeDasharray="2 7" />
        <path
          d="M 46 160 H 84 L 93 145 L 102 178 L 112 160 H 148 L 156 152 L 164 170 L 175 160 H 208 L 217 122 L 228 198 L 239 160 H 274"
          strokeWidth="3"
        />
      </g>
      <circle cx="228" cy="160" r="4.5" fill="currentColor" />
      <circle cx="160" cy="160" r="3.2" fill="currentColor" />
    </>
  );
}

/** Аска: резкие импульсы, разорванная орбита и аварийные штрихи. */
function AsukaSignal() {
  return (
    <>
      <Frame />
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle
          cx="160"
          cy="160"
          r="102"
          strokeWidth="1.2"
          strokeOpacity="0.24"
          strokeDasharray="58 16"
          transform="rotate(-28 160 160)"
        />
        <path
          d="M 46 172 H 78 L 91 124 L 105 214 L 119 146 L 132 188 L 146 160 H 172 L 184 116 L 197 208 L 209 142 L 222 184 L 234 160 H 274"
          strokeWidth="3.2"
        />
        <path
          d="M 46 172 H 78 L 91 124 L 105 214 L 119 146 L 132 188 L 146 160 H 172 L 184 116 L 197 208 L 209 142 L 222 184 L 234 160 H 274"
          strokeWidth="1.1"
          strokeOpacity="0.32"
          transform="translate(0 9)"
        />
        <g strokeWidth="2" strokeOpacity="0.34">
          <path d="M 52 86 L 82 56 M 68 92 L 100 60 M 84 98 L 116 66" />
          <path d="M 204 242 L 236 210 M 220 248 L 252 216" />
        </g>
      </g>
    </>
  );
}

/** Рэй: тишина, ровная линия и один короткий импульс. */
function ReiSignal() {
  return (
    <>
      <Frame />
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <circle cx="160" cy="148" r="98" strokeWidth="1.1" strokeOpacity="0.26" />
        <circle cx="160" cy="148" r="64" strokeWidth="1.2" strokeOpacity="0.38" />
        <circle cx="160" cy="148" r="30" strokeWidth="1" strokeOpacity="0.2" />
        <path
          d="M 60 212 H 140 L 148 202 L 156 226 L 164 212 H 260"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M 96 92 H 112 M 96 102 H 106 M 214 274 H 228"
          strokeWidth="1.2"
          strokeOpacity="0.35"
        />
      </g>
      <circle cx="160" cy="148" r="9" fill="currentColor" />
    </>
  );
}

/** Мисато: командная сетка и прямоугольный сигнал штаба. */
function MisatoSignal() {
  return (
    <>
      <Frame />
      <g
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="160" cy="160" r="100" strokeWidth="1.1" strokeOpacity="0.24" />
        <path
          d="M 160 54 V 100 M 160 220 V 266 M 54 160 H 100 M 220 160 H 266"
          strokeWidth="1.1"
          strokeOpacity="0.34"
          strokeDasharray="2 6"
        />
        <path
          d="M 46 160 H 80 V 134 H 116 V 182 H 154 V 142 H 194 V 176 H 230 V 160 H 274"
          strokeWidth="2.6"
        />
        <circle cx="160" cy="160" r="52" strokeWidth="1.1" strokeOpacity="0.3" />
        <path d="M 146 160 H 174 M 160 146 V 174" strokeWidth="1.2" strokeOpacity="0.4" />
      </g>
      <circle cx="160" cy="160" r="3.5" fill="currentColor" />
    </>
  );
}

/** Каору: плавная волна и двойная орбита — «другой паттерн». */
function KaworuSignal() {
  return (
    <>
      <Frame />
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <circle cx="160" cy="160" r="100" strokeWidth="1.2" strokeOpacity="0.28" />
        <circle cx="160" cy="160" r="70" strokeWidth="1" strokeOpacity="0.2" />
        <g transform="rotate(-32 160 160)">
          <ellipse
            cx="160"
            cy="160"
            rx="120"
            ry="44"
            strokeWidth="1"
            strokeOpacity="0.3"
          />
          <circle cx="280" cy="160" r="4" fill="currentColor" stroke="none" />
        </g>
        <path
          d="M 42 160 C 64 120 84 120 104 160 S 144 200 164 160 S 204 120 224 160 S 264 200 284 160"
          strokeWidth="2.8"
        />
        <path
          d="M 78 82 l 4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 z"
          fill="currentColor"
          stroke="none"
        />
      </g>
      <circle cx="160" cy="160" r="4.5" fill="currentColor" />
    </>
  );
}

export function EvaSignal({
  variant,
  className,
}: {
  variant: EvaSignalVariant;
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
      {variant === "shinji" && <ShinjiSignal />}
      {variant === "asuka" && <AsukaSignal />}
      {variant === "rei" && <ReiSignal />}
      {variant === "misato" && <MisatoSignal />}
      {variant === "kaworu" && <KaworuSignal />}
    </svg>
  );
}

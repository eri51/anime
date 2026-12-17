import type { PortraitId } from "@/content/types";

type PortraitProps = {
  id: PortraitId;
  className?: string;
};

const FACE_PATH =
  "M 200 128 C 160 128 133 158 132 210 C 131 250 140 287 164 318 C 179 338 190 346 200 346 C 210 346 221 338 236 318 C 260 287 269 250 268 210 C 267 158 240 128 200 128 Z";

type Skin = {
  skin: string;
  shadow: string;
};

function Neck({ skin, shadow }: Skin) {
  return (
    <g>
      <path
        d="M 171 296 L 166 378 C 170 396 230 396 234 378 L 229 296 Z"
        fill={skin}
      />
      <path
        d="M 171 304 C 184 323 216 323 229 304 L 231 334 C 214 348 186 348 169 334 Z"
        fill={shadow}
        opacity="0.7"
      />
    </g>
  );
}

function Head({ skin }: Skin) {
  return (
    <g>
      <ellipse cx="129" cy="238" rx="13" ry="21" fill={skin} />
      <ellipse cx="271" cy="238" rx="13" ry="21" fill={skin} />
      <path d={FACE_PATH} fill={skin} />
      <path
        d="M 142 292 C 150 320 176 342 200 344 C 224 342 250 320 258 292 C 246 324 222 350 200 350 C 178 350 154 324 142 292 Z"
        fill="#c38f79"
        opacity="0.28"
      />
    </g>
  );
}

type EyeProps = {
  cx: number;
  cy: number;
  color: string;
  lash?: string;
};

function Eye({ cx, cy, color, lash = "#231b22" }: EyeProps) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="19.5" ry="14.5" fill="#fbf7f0" />
      <ellipse cx={cx + 0.8} cy={cy + 1} rx="11" ry="13.4" fill={color} />
      <ellipse
        cx={cx + 0.8}
        cy={cy + 2}
        rx="7"
        ry="9"
        fill="#15131b"
        opacity="0.24"
      />
      <ellipse cx={cx + 0.8} cy={cy + 2} rx="4.4" ry="6" fill="#14131b" />
      <circle cx={cx + 5.2} cy={cy - 5.6} r="3.4" fill="#ffffff" />
      <circle cx={cx - 5} cy={cy + 6.5} r="1.6" fill="#ffffff" opacity="0.65" />
      <path
        d={`M ${cx - 21.5} ${cy - 1.5} Q ${cx} ${cy - 22} ${cx + 21.5} ${cy - 1.5}`}
        fill="none"
        stroke={lash}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
    </g>
  );
}

function Blush({ opacity = 0.2 }: { opacity?: number }) {
  return (
    <g opacity={opacity}>
      <ellipse cx="154" cy="282" rx="17" ry="6.5" fill="#df7f6e" />
      <ellipse cx="246" cy="282" rx="17" ry="6.5" fill="#df7f6e" />
    </g>
  );
}

function Nose({ shadow = "#c99680" }: { shadow?: string }) {
  return (
    <path
      d="M 197 262 Q 201 268 207 263"
      fill="none"
      stroke={shadow}
      strokeWidth="2.6"
      strokeLinecap="round"
      opacity="0.8"
    />
  );
}

function ShinjiPortrait() {
  const hair = "#242027";
  const hairLight = "#48404f";
  const skin = "#f0cfb7";
  const shadow = "#d3a48a";

  return (
    <g>
      <path
        d="M 122 224 C 112 138 158 88 200 88 C 242 88 288 138 278 224 C 272 250 262 264 250 270 L 150 270 C 138 264 128 250 122 224 Z"
        fill={hair}
      />
      <Neck skin={skin} shadow={shadow} />

      {/* Плагин-сьют */}
      <path
        d="M 26 520 C 36 444 94 408 162 394 L 172 374 L 228 374 L 238 394 C 306 408 364 444 374 520 Z"
        fill="#2e5a98"
      />
      <path
        d="M 26 520 C 36 444 94 408 162 394 L 172 374 L 190 374 L 166 412 C 116 430 82 466 72 520 Z"
        fill="#234a82"
        opacity="0.9"
      />
      <path
        d="M 238 394 L 306 410 C 352 432 374 468 380 520 L 340 520 C 326 462 286 426 224 410 Z"
        fill="#3d70b5"
      />
      <path
        d="M 160 394 C 174 410 226 410 240 394 L 250 414 C 226 434 174 434 150 414 Z"
        fill="#e9e4da"
      />
      <path
        d="M 174 430 C 190 442 210 442 226 430"
        fill="none"
        stroke="#f2eee6"
        strokeWidth="6"
        opacity="0.8"
      />
      <path
        d="M 100 520 C 104 474 124 442 148 426"
        fill="none"
        stroke="#e8e4dc"
        strokeWidth="6"
        opacity="0.8"
      />
      <path
        d="M 300 520 C 296 474 276 442 252 426"
        fill="none"
        stroke="#e8e4dc"
        strokeWidth="6"
        opacity="0.8"
      />

      <Head skin={skin} shadow={shadow} />

      {/* Волосы */}
      <path
        d="M 126 214 C 118 146 156 96 200 96 C 244 96 282 146 274 214 C 268 196 260 180 250 168 C 246 188 238 204 228 214 C 224 196 216 180 206 168 C 200 190 190 206 178 216 C 174 198 166 182 156 170 C 150 188 142 204 134 214 Z"
        fill={hair}
      />
      <path
        d="M 128 230 C 120 256 124 280 134 300 C 138 276 142 254 150 236 Z"
        fill={hair}
      />
      <path
        d="M 272 230 C 280 256 276 280 266 300 C 262 276 258 254 250 236 Z"
        fill={hair}
      />
      <path
        d="M 156 138 C 178 112 218 108 244 132"
        fill="none"
        stroke={hairLight}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.55"
      />

      <Eye cx={168} cy={238} color="#5b87bd" lash="#211a20" />
      <Eye cx={232} cy={238} color="#5b87bd" lash="#211a20" />
      <path
        d="M 146 210 Q 163 205 184 197"
        fill="none"
        stroke={hair}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 254 210 Q 237 205 216 197"
        fill="none"
        stroke={hair}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Nose shadow={shadow} />
      <path
        d="M 189 294 Q 200 287 211 294"
        fill="none"
        stroke="#6f4f46"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Blush opacity={0.14} />
    </g>
  );
}

function AsukaPortrait() {
  const hair = "#e4552f";
  const hairShadow = "#ad3d22";
  const hairLight = "#ff9364";
  const skin = "#f4d4bc";
  const shadow = "#d7a68d";

  return (
    <g>
      <path
        d="M 118 232 C 102 146 154 88 200 88 C 246 88 298 146 282 232 C 292 316 300 392 286 462 C 272 484 250 470 238 444 L 162 444 C 150 470 128 484 114 462 C 100 392 108 316 118 232 Z"
        fill={hairShadow}
      />
      <Neck skin={skin} shadow={shadow} />

      {/* Красный плагин-сьют */}
      <path
        d="M 26 520 C 36 446 94 408 164 394 L 174 374 L 226 374 L 236 394 C 306 408 364 446 374 520 Z"
        fill="#c33a2b"
      />
      <path
        d="M 26 520 C 36 446 94 408 164 394 L 174 374 L 190 374 L 168 414 C 118 432 86 470 76 520 Z"
        fill="#98271e"
        opacity="0.85"
      />
      <path
        d="M 236 394 C 282 412 316 444 336 486 L 342 520 L 380 520 C 372 462 330 424 284 406 Z"
        fill="#e47045"
        opacity="0.55"
      />
      <path
        d="M 158 394 C 174 412 226 412 242 394 L 250 414 C 228 434 172 434 150 412 Z"
        fill="#f3ede3"
      />
      <path
        d="M 160 396 C 178 410 222 410 240 396"
        fill="none"
        stroke="#7b2420"
        strokeWidth="4"
        opacity="0.7"
      />
      <path
        d="M 86 520 C 96 468 122 438 152 420"
        fill="none"
        stroke="#f0d7c1"
        strokeWidth="5"
        opacity="0.8"
      />
      <path
        d="M 316 520 C 306 468 282 438 252 420"
        fill="none"
        stroke="#f0d7c1"
        strokeWidth="5"
        opacity="0.8"
      />

      <Head skin={skin} shadow={shadow} />

      {/* Передние пряди */}
      <path
        d="M 128 218 C 120 144 156 94 200 94 C 244 94 280 144 272 218 C 262 196 250 178 236 164 C 228 190 214 208 196 218 C 192 196 182 178 168 164 C 158 184 144 202 128 218 Z"
        fill={hair}
      />
      <path
        d="M 132 212 C 114 280 110 356 122 426 C 130 462 148 484 160 496 C 146 444 142 386 150 332 C 156 286 164 244 172 216 Z"
        fill={hair}
      />
      <path
        d="M 132 212 C 114 280 110 356 122 426 C 130 462 148 484 160 496 C 146 444 142 386 150 332 C 156 286 164 244 172 216 Z"
        fill={hair}
        transform="translate(400 0) scale(-1 1)"
      />
      <path
        d="M 154 134 C 180 108 222 108 248 136"
        fill="none"
        stroke={hairLight}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d="M 128 270 C 122 320 124 372 132 412"
        fill="none"
        stroke={hairLight}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.35"
      />
      <path
        d="M 272 270 C 278 320 276 372 268 412"
        fill="none"
        stroke={hairLight}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.35"
      />

      {/* Интерфейсный шлем */}
      <g>
        <rect x="106" y="214" width="26" height="38" rx="8" fill="#85281f" />
        <circle cx="119" cy="233" r="7" fill="#f2e7d8" />
        <rect x="268" y="214" width="26" height="38" rx="8" fill="#85281f" />
        <circle cx="281" cy="233" r="7" fill="#f2e7d8" />
      </g>

      <Eye cx={168} cy={238} color="#4e88c7" lash="#3b1c1a" />
      <Eye cx={232} cy={238} color="#4e88c7" lash="#3b1c1a" />
      <path
        d="M 145 208 Q 164 198 184 202"
        fill="none"
        stroke={hairShadow}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 255 205 Q 236 195 216 201"
        fill="none"
        stroke={hairShadow}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Nose shadow={shadow} />
      <path
        d="M 188 293 C 196 300 208 298 215 288"
        fill="none"
        stroke="#7b3b31"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <Blush opacity={0.2} />
    </g>
  );
}

function ReiPortrait() {
  const hair = "#a9d8ef";
  const hairShadow = "#7db4d2";
  const hairLight = "#d9f1ff";
  const skin = "#f7e1d4";
  const shadow = "#d8b3a0";

  return (
    <g>
      <path
        d="M 120 232 C 116 148 156 96 200 96 C 244 96 284 148 280 232 C 282 286 272 316 252 330 L 148 330 C 128 316 118 286 120 232 Z"
        fill={hairShadow}
      />
      <Neck skin={skin} shadow={shadow} />

      {/* Белый плагин-сьют */}
      <path
        d="M 26 520 C 36 444 94 408 162 394 L 172 374 L 228 374 L 238 394 C 306 408 364 444 374 520 Z"
        fill="#ece8df"
      />
      <path
        d="M 26 520 C 36 444 94 408 162 394 L 172 374 L 190 374 L 166 412 C 116 430 82 466 72 520 Z"
        fill="#d3ccbf"
        opacity="0.75"
      />
      <path
        d="M 238 394 C 282 410 316 440 338 482 L 346 520 L 380 520 C 372 460 330 422 282 404 Z"
        fill="#f6f2ea"
      />
      <path
        d="M 156 394 C 174 414 226 414 244 394 L 252 414 C 230 436 170 436 148 414 Z"
        fill="#25242b"
      />
      <path
        d="M 162 400 C 180 412 220 412 238 400"
        fill="none"
        stroke="#c8392d"
        strokeWidth="4"
        opacity="0.9"
      />
      <path
        d="M 154 426 C 176 438 224 438 246 426"
        fill="none"
        stroke="#c8392d"
        strokeWidth="4"
        opacity="0.85"
      />
      <path
        d="M 96 520 C 102 472 124 440 150 424"
        fill="none"
        stroke="#c8392d"
        strokeWidth="5"
        opacity="0.85"
      />
      <path
        d="M 304 520 C 298 472 276 440 250 424"
        fill="none"
        stroke="#c8392d"
        strokeWidth="5"
        opacity="0.85"
      />
      <path
        d="M 200 436 L 200 520"
        fill="none"
        stroke="#b8b0a3"
        strokeWidth="2"
        opacity="0.7"
      />

      <Head skin={skin} shadow={shadow} />

      {/* Прямые пряди */}
      <path
        d="M 128 214 C 118 250 118 292 132 316 C 142 322 152 316 158 304 C 150 280 148 248 152 220 Z"
        fill={hair}
      />
      <path
        d="M 128 214 C 118 250 118 292 132 316 C 142 322 152 316 158 304 C 150 280 148 248 152 220 Z"
        fill={hair}
        transform="translate(400 0) scale(-1 1)"
      />
      <path
        d="M 126 222 C 122 146 160 100 200 100 C 240 100 278 146 274 222 C 262 214 252 214 244 212 C 238 204 230 200 222 202 C 214 194 200 192 190 202 C 180 196 168 200 162 210 C 152 206 140 210 132 218 Z"
        fill={hair}
      />
      <path
        d="M 154 144 C 178 120 222 118 248 142"
        fill="none"
        stroke={hairLight}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.65"
      />

      <Eye cx={168} cy={238} color="#b33f40" lash="#4f3a3c" />
      <Eye cx={232} cy={238} color="#b33f40" lash="#4f3a3c" />
      <path
        d="M 147 206 Q 164 203 184 206"
        fill="none"
        stroke={hairShadow}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M 253 206 Q 236 203 216 206"
        fill="none"
        stroke={hairShadow}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <Nose shadow={shadow} />
      <path
        d="M 191 293 L 209 293"
        fill="none"
        stroke="#805649"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <g transform="rotate(-16 246 292)">
        <rect x="230" y="286" width="32" height="10" rx="4" fill="#f8f1e5" />
        <path
          d="M 240 287 L 248 295"
          stroke="#d8cdbb"
          strokeWidth="1.5"
        />
      </g>
    </g>
  );
}

function MisatoPortrait() {
  const hair = "#3a2a4b";
  const hairShadow = "#281c35";
  const hairLight = "#6f4f8b";
  const skin = "#f1ceb4";
  const shadow = "#d2a186";

  return (
    <g>
      <path
        d="M 118 236 C 102 142 154 88 200 88 C 246 88 298 142 282 236 C 302 320 314 416 300 504 L 264 520 L 136 520 L 100 504 C 86 416 98 320 118 236 Z"
        fill={hairShadow}
      />
      <Neck skin={skin} shadow={shadow} />

      {/* Красная куртка */}
      <path
        d="M 22 520 C 34 440 92 406 160 392 L 172 372 L 228 372 L 240 392 C 308 406 366 440 378 520 Z"
        fill="#9c312d"
      />
      <path
        d="M 22 520 C 34 440 92 406 160 392 L 172 372 L 184 372 L 166 408 C 116 426 78 462 64 520 Z"
        fill="#74231f"
        opacity="0.8"
      />
      <path
        d="M 240 392 C 292 410 330 446 344 492 L 344 520 L 378 520 C 366 452 320 412 266 398 Z"
        fill="#bd433a"
        opacity="0.55"
      />
      {/* Чёрная майка */}
      <path
        d="M 166 390 L 200 490 L 234 390 L 218 380 L 200 450 L 182 380 Z"
        fill="#1b1a1f"
      />
      {/* Отвороты куртки */}
      <path
        d="M 160 392 L 186 380 L 202 460 L 188 470 Z"
        fill="#b3423b"
      />
      <path
        d="M 240 392 L 214 380 L 198 460 L 212 470 Z"
        fill="#b3423b"
      />
      {/* Кулон */}
      <path
        d="M 178 392 C 184 412 194 424 200 434 C 206 424 216 412 222 392"
        fill="none"
        stroke="#d7b46a"
        strokeWidth="1.8"
        opacity="0.9"
      />
      <g stroke="#e2bf74" strokeWidth="3.4" strokeLinecap="round">
        <path d="M 200 438 L 200 466" />
        <path d="M 191 448 L 209 448" />
      </g>
      <circle cx="200" cy="436" r="3.2" fill="#e2bf74" />
      {/* Застёжка */}
      <path
        d="M 200 470 L 200 520"
        stroke="#cfbcae"
        strokeWidth="2"
        opacity="0.65"
      />

      <Head skin={skin} shadow={shadow} />

      {/* Волосы: косой пробор и длинная прядь */}
      <path
        d="M 126 222 C 122 134 160 90 200 90 C 242 90 280 136 274 222 C 268 194 256 168 238 152 C 228 184 212 208 190 224 C 192 198 186 174 174 158 C 160 182 144 204 126 222 Z"
        fill={hair}
      />
      <path
        d="M 136 206 C 112 280 104 360 116 448 C 122 476 140 492 154 498 C 142 448 140 396 148 346 C 154 306 162 264 170 232 Z"
        fill={hair}
      />
      <path
        d="M 136 206 C 112 280 104 360 116 448 C 122 476 140 492 154 498 C 142 448 140 396 148 346 C 154 306 162 264 170 232 Z"
        fill={hair}
        transform="translate(400 0) scale(-1 1)"
      />
      <path
        d="M 244 128 C 262 144 272 168 272 196"
        fill="none"
        stroke={hairLight}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M 132 262 C 122 330 122 398 134 452"
        fill="none"
        stroke={hairLight}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.35"
      />

      <Eye cx={168} cy={238} color="#9c683b" lash="#2c1d2c" />
      <Eye cx={232} cy={238} color="#9c683b" lash="#2c1d2c" />
      <path
        d="M 145 208 Q 164 199 184 202"
        fill="none"
        stroke={hairShadow}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 255 208 Q 236 199 216 202"
        fill="none"
        stroke={hairShadow}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Nose shadow={shadow} />
      <path
        d="M 187 290 C 196 298 210 297 216 286"
        fill="none"
        stroke="#7a453a"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M 196 303 Q 204 306 212 302"
        fill="none"
        stroke="#c18f7a"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.7"
      />
      <Blush opacity={0.2} />
    </g>
  );
}

function KaworuPortrait() {
  const hair = "#d2cdc6";
  const hairShadow = "#a8a29b";
  const hairLight = "#f4f1ec";
  const skin = "#f6e0d2";
  const shadow = "#d8b6a3";

  return (
    <g>
      <path
        d="M 124 224 C 112 140 156 88 200 88 C 244 88 288 140 276 224 C 270 256 258 274 244 284 L 156 284 C 142 274 130 256 124 224 Z"
        fill={hairShadow}
      />
      <Neck skin={skin} shadow={shadow} />

      {/* Белая рубашка */}
      <path
        d="M 26 520 C 36 444 94 408 160 392 L 170 374 L 230 374 L 240 392 C 306 408 364 444 374 520 Z"
        fill="#e9e4da"
      />
      <path
        d="M 26 520 C 36 444 94 408 160 392 L 170 374 L 184 374 L 166 410 C 116 428 82 466 72 520 Z"
        fill="#c9c2b5"
        opacity="0.65"
      />
      <path
        d="M 240 392 C 288 410 326 444 342 488 L 346 520 L 380 520 C 368 450 324 412 270 398 Z"
        fill="#f8f4ed"
      />
      <path
        d="M 174 372 L 200 424 L 226 372 L 214 366 L 200 400 L 186 366 Z"
        fill="#232128"
      />
      <path
        d="M 172 376 L 198 430 L 183 440 L 154 390 Z"
        fill="#f7f3eb"
      />
      <path
        d="M 228 376 L 202 430 L 217 440 L 246 390 Z"
        fill="#f7f3eb"
      />
      <path
        d="M 178 388 C 178 428 178 472 182 520"
        stroke="#c4bcad"
        strokeWidth="2.2"
        fill="none"
        opacity="0.8"
      />

      <Head skin={skin} shadow={shadow} />

      {/* Серебристые пряди */}
      <path
        d="M 126 216 C 118 142 158 94 200 94 C 242 94 282 142 274 216 C 262 200 252 186 244 172 C 238 192 228 208 216 216 C 214 198 208 184 200 172 C 190 194 178 208 164 216 C 162 198 154 184 144 174 C 138 190 132 204 126 216 Z"
        fill={hair}
      />
      <path
        d="M 154 136 C 180 110 224 110 250 138"
        fill="none"
        stroke={hairLight}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M 152 182 C 146 214 142 244 144 276 C 150 250 158 220 164 196 Z"
        fill={hair}
      />
      <path
        d="M 248 182 C 254 214 258 244 256 276 C 250 250 242 220 236 196 Z"
        fill={hair}
      />

      <Eye cx={168} cy={238} color="#b74646" lash="#5a4a4c" />
      <Eye cx={232} cy={238} color="#b74646" lash="#5a4a4c" />
      <path
        d="M 146 208 Q 164 200 184 203"
        fill="none"
        stroke={hairShadow}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d="M 254 208 Q 236 200 216 203"
        fill="none"
        stroke={hairShadow}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <Nose shadow={shadow} />
      <path
        d="M 186 291 Q 200 301 214 291"
        fill="none"
        stroke="#8a5c50"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Blush opacity={0.14} />
    </g>
  );
}

function FrierenPortrait() {
  const hair = "#eae6da";
  const hairShadow = "#c6c0b0";
  const hairLight = "#fdfaf3";
  const skin = "#f4ddcd";
  const shadow = "#d6b4a0";

  return (
    <g>
      <path
        d="M 120 234 C 114 148 156 92 200 92 C 244 92 286 148 280 234 C 288 312 292 380 282 436 L 236 444 L 164 444 L 118 436 C 108 380 112 312 120 234 Z"
        fill={hairShadow}
      />
      <path
        d="M 118 286 C 94 348 92 414 108 478 C 124 498 148 480 152 452 C 138 408 134 348 140 298 Z"
        fill={hairShadow}
      />
      <path
        d="M 118 286 C 94 348 92 414 108 478 C 124 498 148 480 152 452 C 138 408 134 348 140 298 Z"
        fill={hairShadow}
        transform="translate(400 0) scale(-1 1)"
      />

      <Neck skin={skin} shadow={shadow} />

      {/* Мантия */}
      <path
        d="M 22 520 C 34 442 92 406 158 392 L 184 368 L 216 368 L 242 392 C 308 406 366 442 378 520 Z"
        fill="#f1ede2"
      />
      <path
        d="M 22 520 C 34 442 92 406 158 392 L 170 372 L 182 372 L 166 408 C 116 426 78 464 64 520 Z"
        fill="#d8d2c4"
        opacity="0.7"
      />
      {/* Тёмная одежда под плащом */}
      <path
        d="M 174 384 C 184 420 190 448 200 472 C 210 448 216 420 226 384 L 214 376 L 200 402 L 186 376 Z"
        fill="#243b31"
      />
      {/* Золотые линии и застёжка */}
      <path
        d="M 168 398 C 158 446 156 486 164 520"
        fill="none"
        stroke="#b28944"
        strokeWidth="3"
        opacity="0.8"
      />
      <path
        d="M 232 398 C 242 446 244 486 236 520"
        fill="none"
        stroke="#b28944"
        strokeWidth="3"
        opacity="0.8"
      />
      <circle cx="200" cy="408" r="11" fill="#c39a4f" />
      <circle cx="200" cy="408" r="5" fill="#243b31" />
      <path
        d="M 200 419 L 200 448"
        stroke="#b28944"
        strokeWidth="2.4"
        opacity="0.75"
      />

      {/* Эльфийские уши */}
      <path
        d="M 138 228 C 118 218 100 222 84 234 C 102 246 122 250 142 248 Z"
        fill={skin}
      />
      <path
        d="M 262 228 C 282 218 300 222 316 234 C 298 246 278 250 258 248 Z"
        fill={skin}
      />
      <path
        d="M 130 232 C 114 228 102 230 94 235"
        fill="none"
        stroke={shadow}
        strokeWidth="2.2"
        opacity="0.6"
        strokeLinecap="round"
      />
      <path
        d="M 270 232 C 286 228 298 230 306 235"
        fill="none"
        stroke={shadow}
        strokeWidth="2.2"
        opacity="0.6"
        strokeLinecap="round"
      />

      <Head skin={skin} shadow={shadow} />

      {/* Белые пряди */}
      <path
        d="M 130 208 C 120 274 120 338 132 398 C 138 426 152 442 162 450 C 152 400 152 352 158 310 C 164 272 170 242 174 220 Z"
        fill={hair}
      />
      <path
        d="M 130 208 C 120 274 120 338 132 398 C 138 426 152 442 162 450 C 152 400 152 352 158 310 C 164 272 170 242 174 220 Z"
        fill={hair}
        transform="translate(400 0) scale(-1 1)"
      />
      <path
        d="M 128 222 C 122 142 160 94 200 94 C 240 94 278 142 272 222 C 262 200 250 182 236 168 C 228 190 214 206 200 218 C 194 198 184 180 172 168 C 158 184 142 202 128 222 Z"
        fill={hair}
      />
      <path
        d="M 196 150 C 194 182 196 206 200 224 C 206 204 210 182 210 158 Z"
        fill={hairLight}
        opacity="0.7"
      />
      <path
        d="M 154 134 C 180 108 222 108 248 134"
        fill="none"
        stroke={hairLight}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M 128 272 C 122 326 124 376 134 420"
        fill="none"
        stroke={hairLight}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M 272 272 C 278 326 276 376 266 420"
        fill="none"
        stroke={hairLight}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />

      <Eye cx={168} cy={238} color="#5f916d" lash="#7f786c" />
      <Eye cx={232} cy={238} color="#5f916d" lash="#7f786c" />
      <path
        d="M 147 206 Q 164 201 184 204"
        fill="none"
        stroke={hairShadow}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M 253 206 Q 236 201 216 204"
        fill="none"
        stroke={hairShadow}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <Nose shadow={shadow} />
      <path
        d="M 190 292 Q 200 297 210 292"
        fill="none"
        stroke="#8a5c50"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <Blush opacity={0.15} />
    </g>
  );
}

function FernPortrait() {
  const hair = "#6b4f92";
  const hairShadow = "#4d386b";
  const hairLight = "#a68ac9";
  const skin = "#f3d8c6";
  const shadow = "#d4ad98";

  return (
    <g>
      <path
        d="M 116 232 C 100 146 154 88 200 88 C 246 88 300 146 284 232 C 296 320 306 410 292 490 C 276 512 250 498 238 468 L 162 468 C 150 498 124 512 108 490 C 94 410 104 320 116 232 Z"
        fill={hairShadow}
      />
      <Neck skin={skin} shadow={shadow} />

      {/* Тёмный плащ */}
      <path
        d="M 26 520 C 36 444 94 408 162 392 L 174 372 L 226 372 L 238 392 C 306 408 364 444 374 520 Z"
        fill="#2a2536"
      />
      <path
        d="M 26 520 C 36 444 94 408 162 392 L 174 372 L 186 372 L 166 410 C 116 428 82 466 72 520 Z"
        fill="#1c1825"
        opacity="0.8"
      />
      <path
        d="M 238 392 C 288 410 326 444 342 488 L 346 520 L 380 520 C 368 450 324 412 270 398 Z"
        fill="#3f354f"
      />
      <path
        d="M 156 396 C 174 412 226 412 244 396 L 250 414 C 228 434 172 434 150 414 Z"
        fill="#efe9dd"
      />
      <circle cx="200" cy="448" r="7" fill="#c19a52" />
      <path
        d="M 160 420 C 180 432 220 432 240 420"
        fill="none"
        stroke="#c19a52"
        strokeWidth="2"
        opacity="0.6"
      />

      <Head skin={skin} shadow={shadow} />

      {/* Длинные пряди */}
      <path
        d="M 130 210 C 116 290 114 374 126 446 C 134 476 150 492 162 502 C 150 448 148 388 154 332 C 160 280 168 240 174 216 Z"
        fill={hair}
      />
      <path
        d="M 130 210 C 116 290 114 374 126 446 C 134 476 150 492 162 502 C 150 448 148 388 154 332 C 160 280 168 240 174 216 Z"
        fill={hair}
        transform="translate(400 0) scale(-1 1)"
      />
      <path
        d="M 126 222 C 122 146 160 98 200 98 C 240 98 278 146 274 222 C 262 212 250 210 240 208 L 236 186 C 226 200 214 210 200 214 C 194 200 184 190 172 186 L 168 208 C 156 204 144 208 134 214 Z"
        fill={hair}
      />
      <path
        d="M 154 134 C 180 108 222 108 248 134"
        fill="none"
        stroke={hairLight}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <g transform="rotate(22 250 166)">
        <rect x="236" y="160" width="30" height="9" rx="4" fill="#c05a49" />
      </g>

      <Eye cx={168} cy={238} color="#7b62b1" lash="#312440" />
      <Eye cx={232} cy={238} color="#7b62b1" lash="#312440" />
      <path
        d="M 147 207 Q 164 204 184 206"
        fill="none"
        stroke={hairShadow}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M 253 207 Q 236 204 216 206"
        fill="none"
        stroke={hairShadow}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <Nose shadow={shadow} />
      <path
        d="M 191 293 L 209 293"
        fill="none"
        stroke="#805d51"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <Blush opacity={0.15} />
    </g>
  );
}

function StarkPortrait() {
  const hair = "#b94c36";
  const hairShadow = "#8a3223";
  const hairLight = "#e6815f";
  const skin = "#f0ceb4";
  const shadow = "#d1a388";

  return (
    <g>
      <path
        d="M 118 226 C 104 144 150 84 200 84 C 250 84 296 144 282 226 C 278 254 266 272 252 282 L 148 282 C 134 272 122 254 118 226 Z"
        fill={hairShadow}
      />
      <Neck skin={skin} shadow={shadow} />

      {/* Широкие плечи, куртка и мех */}
      <path
        d="M 8 520 C 24 438 86 400 158 388 L 168 368 L 232 368 L 242 388 C 314 400 376 438 392 520 Z"
        fill="#4b3a31"
      />
      <path
        d="M 8 520 C 24 438 86 400 158 388 L 174 422 C 138 448 110 480 100 520 Z"
        fill="#8f3d2e"
      />
      <path
        d="M 392 520 C 376 438 314 400 242 388 L 226 422 C 262 448 290 480 300 520 Z"
        fill="#a44735"
      />
      <path
        d="M 298 414 L 178 520"
        stroke="#2a1c18"
        strokeWidth="14"
        opacity="0.85"
      />
      <path
        d="M 288 410 L 176 510"
        stroke="#c9a66b"
        strokeWidth="3"
        opacity="0.65"
      />
      <path
        d="M 140 396 C 142 372 158 358 178 360 C 186 348 214 348 222 360 C 242 358 258 372 260 396 C 248 412 228 420 200 420 C 172 420 152 412 140 396 Z"
        fill="#d6c9b2"
      />
      <g
        fill="none"
        stroke="#ad9f87"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      >
        <path d="M 162 386 C 170 378 180 376 190 380" />
        <path d="M 238 386 C 230 378 220 376 210 380" />
        <path d="M 200 398 L 200 414" />
      </g>

      <Head skin={skin} shadow={shadow} />

      {/* Лохматые волосы */}
      <path
        d="M 126 218 C 120 144 158 96 200 96 C 242 96 280 144 274 218 C 262 200 252 184 242 172 C 236 192 226 206 214 214 C 210 196 204 182 196 170 C 186 192 174 206 160 214 C 158 196 150 182 140 172 C 134 188 130 206 126 218 Z"
        fill={hair}
      />
      <g fill={hair}>
        <path d="M 142 128 L 124 84 L 158 108 Z" />
        <path d="M 166 108 L 168 66 L 190 102 Z" />
        <path d="M 204 98 L 220 58 L 234 102 Z" />
        <path d="M 234 104 L 262 74 L 262 116 Z" />
        <path d="M 260 130 L 294 110 L 276 154 Z" />
        <path d="M 132 156 L 98 144 L 124 178 Z" />
      </g>
      <path
        d="M 158 136 C 184 111 222 111 246 138"
        fill="none"
        stroke={hairLight}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.6"
      />

      <Eye cx={168} cy={238} color="#c27a34" lash="#3a2019" />
      <Eye cx={232} cy={238} color="#c27a34" lash="#3a2019" />
      <path
        d="M 144 208 Q 164 197 185 201"
        fill="none"
        stroke={hairShadow}
        strokeWidth="5.4"
        strokeLinecap="round"
      />
      <path
        d="M 256 208 Q 236 197 215 201"
        fill="none"
        stroke={hairShadow}
        strokeWidth="5.4"
        strokeLinecap="round"
      />
      <Nose shadow={shadow} />
      <path
        d="M 183 289 Q 200 303 217 289"
        fill="none"
        stroke="#7a3f32"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M 191 293 Q 200 300 209 293"
        fill="#f8f1e7"
        opacity="0.8"
      />
      <Blush opacity={0.14} />
    </g>
  );
}

export function Portrait({ id, className }: PortraitProps) {
  return (
    <svg
      viewBox="0 0 400 520"
      preserveAspectRatio="xMidYMax meet"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {id === "shinji" && <ShinjiPortrait />}
      {id === "asuka" && <AsukaPortrait />}
      {id === "rei" && <ReiPortrait />}
      {id === "misato" && <MisatoPortrait />}
      {id === "kaworu" && <KaworuPortrait />}
      {id === "frieren" && <FrierenPortrait />}
      {id === "fern" && <FernPortrait />}
      {id === "stark" && <StarkPortrait />}
    </svg>
  );
}

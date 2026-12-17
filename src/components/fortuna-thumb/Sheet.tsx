"use client";

import { DOT, GLYPHS } from "@/components/fortuna/reel/wordmark";

/**
 * The thumbnail's wordmark, as the case study's construction sheet
 * (WordmarkSpec) that becomes the finished mark.
 *
 * One clock, T in seconds, and everything is a pure function of it, so
 * the way back is the way there played backwards:
 *
 *   0.35  The sheet draws itself in, centred and large, in the spec's own
 *         order: frame and band ruled, guides dropped, letters traced and
 *         hatched, measurements laid over, numbers written in.
 *   DRAWN Then the loop, forever: hold on the sheet, clean up and move to
 *         the phones, hold there, move back and rebuild.
 *
 * The cleaning up: the measurements and guides rub out, the outline and
 * hatch give way to solid green and the full stop to solid orange. The
 * move: the mark shrinks and slides right to where the old thumbnail's
 * wordmark sat (the same outlines, 4.956 times the size), while the phones,
 * rings and dots come in around it.
 */

export const GREEN = "#69BD45";
const ORANGE = "#F58120";

/** The scene is 2400 x 1200; one sheet unit is a wordmark unit. */
const MARK_W = 206;
const Y = 39.94;
const X_TOP = 12.46;
const BOX = { x: 0, y: -36, w: MARK_W, h: 112 };
const BAND = { x: -26, y: 0, w: MARK_W + 52, h: Y };
const GUIDES = [3.11, 13.5, 195.29, 206];
const BOX_R = 3;
function inset(x: number) {
  const d = Math.min(x - BOX.x, BOX.x + BOX.w - x);
  return d >= BOX_R ? 0 : BOX_R - Math.sqrt(BOX_R ** 2 - (BOX_R - d) ** 2);
}
const BARS: [number, number, string][] = [
  [30.62, 37.6, "0.67Z"],
  [53.56, 63.94, "Z"],
  [109.96, 115.96, "0.58Z"],
  [173.82, 178.86, "0.49Z"],
];
const BAR_TOP = -14;
const BAR_BOTTOM = 52;

function bracket(x0: number, x1: number, y: number, dir: 1 | -1) {
  const t = 4 * dir;
  const a = 1.3;
  const arrow = (x: number) => `M${x - a} ${y + t - 1.6 * dir} L${x} ${y + t} L${x + a} ${y + t - 1.6 * dir}`;
  return `M${x0} ${y + t} V${y} H${x1} V${y + t} ${arrow(x0)} ${arrow(x1)}`;
}
function vbracket(y0: number, y1: number, x: number, dir: 1 | -1) {
  const t = 4 * dir;
  const a = 1.3;
  const arrow = (y: number) => `M${x + t - 1.6 * dir} ${y - a} L${x + t} ${y} L${x + t - 1.6 * dir} ${y + a}`;
  return `M${x + t} ${y0} H${x} V${y1} H${x + t} ${arrow(y0)} ${arrow(y1)}`;
}
const BRACKETS = [
  bracket(0, MARK_W, -46, 1),
  vbracket(0, Y, MARK_W + 40, -1),
  vbracket(X_TOP, Y, -40, 1),
  bracket(3.11, 13.5, BOX.y + BOX.h + 10, -1),
  bracket(195.29, 206, BOX.y + BOX.h + 10, -1),
];
const LABELS: { x: number; y: number; text: string[]; align?: "start" | "end"; hang?: boolean; at: number }[] = [
  { x: MARK_W / 2, y: -52, text: ["5.16Y"], at: 3.05 },
  { x: MARK_W + 46, y: Y / 2, text: ["Y"], align: "start", at: 3.15 },
  { x: -46, y: (X_TOP + Y) / 2, text: ["0.69Y"], align: "end", at: 3.2 },
  ...BARS.map(([a, b, text], i) => ({ x: (a + b) / 2, y: BAR_TOP - 4.5, text: [text], at: 2.75 + i * 0.1 })),
  { x: 8.3, y: BOX.y + BOX.h + 13, text: ["Stem", "Z = 0.26Y"], hang: true, at: 3.3 },
  { x: 200.65, y: BOX.y + BOX.h + 13, text: ["Full stop", "1.03Z"], hang: true, at: 3.4 },
];
const LABEL_SIZE = 4.2;

/* The clock. */
const START = 0.35;
const PACE = 0.55;
/** When the last of the sheet has drawn in. */
export const DRAWN = START + 3.95 * PACE;
const HOLD = 3;
const MOVE = 2;
const PERIOD = 2 * (HOLD + MOVE);
/** A moment in the hold on the phones: where reduced motion rests. */
export const AT_PHONES = DRAWN + HOLD + MOVE + 1;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const inOut = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);
export const outCubic = (v: number) => 1 - (1 - v) ** 3;

/** How far along the way to the phones: 0 on the sheet, 1 on the phones, linear. */
function towards(T: number) {
  if (T < DRAWN) return 0;
  const c = (T - DRAWN) % PERIOD;
  if (c < HOLD) return 0;
  if (c < HOLD + MOVE) return (c - HOLD) / MOVE;
  if (c < 2 * HOLD + MOVE) return 1;
  return 1 - (c - 2 * HOLD - MOVE) / MOVE;
}

/** f: the clean-up (lines out, fill in). m: the move, and the phones' arrival. */
export function stage(T: number) {
  const u = towards(T);
  return { f: inOut(clamp01(u / 0.45)), m: inOut(clamp01((u - 0.3) / 0.7)) };
}

/** Where the sheet sits: centred and large, then on the old wordmark's spot. */
const S0 = 6;
const O0 = { x: 1200 - (MARK_W / 2) * S0, y: 600 - 20 * S0 };
const S1 = 1021 / MARK_W;
const O1 = { x: 1146, y: 477.5 };

/** The sheet at time T. `px` is one screen pixel in scene units. */
export default function Sheet({ T, px }: { T: number; px: number }) {
  const { f, m } = stage(T);
  const s = S0 + (S1 - S0) * m;
  const ox = O0.x + (O1.x - O0.x) * m;
  const oy = O0.y + (O1.y - O0.y) * m;

  /** How far one piece has drawn in, by the spec's delay and duration. */
  const drawn = (at: number, dur: number) => inOut(clamp01((T - START - at * PACE) / (dur * PACE)));
  /** How far one piece has rubbed out, the k-th of n in the clean-up's order. */
  const rubbed = (k: number, n: number) => clamp01((f - (0.45 * k) / n) / 0.55);
  const hair = { strokeWidth: (px * 1.1) / s, fill: "none", stroke: GREEN, pathLength: 1 } as const;
  const dash = (v: number) => ({ strokeDasharray: 1, strokeDashoffset: 1 - v });

  // The clean-up runs labels first, then brackets and bars, then the guides
  // and the frame, so the last thing ruled is the first rubbed out.
  const N = 6;

  return (
    <g transform={`translate(${ox} ${oy}) scale(${s})`}>
      <defs>
        <pattern id="fthumb-hatch" patternUnits="userSpaceOnUse" width="1.4" height="1.4" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="1.4" stroke={GREEN} strokeWidth="0.3" strokeOpacity="0.65" />
        </pattern>
        <pattern id="fthumb-hatch-dot" patternUnits="userSpaceOnUse" width="1.4" height="1.4" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="1.4" stroke={ORANGE} strokeWidth="0.3" strokeOpacity="0.6" />
        </pattern>
      </defs>

      {/* The frame, the band, the guides. */}
      <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={BOX_R} {...hair} strokeOpacity={0.55} style={dash(drawn(0, 1.1) * (1 - rubbed(5, N)))} />
      <rect x={BAND.x} y={BAND.y} width={BAND.w} height={BAND.h} rx={3} {...hair} strokeOpacity={0.55} style={dash(drawn(0.25, 1.1) * (1 - rubbed(5, N)))} />
      {GUIDES.map((x, i) => (
        <path key={x} d={`M${x} ${BOX.y + inset(x)} V${BOX.y + BOX.h - inset(x)}`} {...hair} strokeOpacity={0.45} style={dash(drawn(0.7 + i * 0.08, 0.7) * (1 - rubbed(4, N)))} />
      ))}
      <path d={`M${BAND.x} ${X_TOP} H${BAND.x + BAND.w}`} {...hair} strokeOpacity={0.45} style={dash(drawn(0.85, 0.9) * (1 - rubbed(4, N)))} />

      {/* The letters: traced, hatched, then solid. */}
      {GLYPHS.map((g, i) => {
        const at = 1.1 + i * 0.12;
        return (
          <g key={g.key}>
            <path d={g.d} fill="url(#fthumb-hatch)" opacity={drawn(at + 0.55, 0.5) * (1 - f)} />
            <path d={g.d} fill={GREEN} opacity={f} />
            <path d={g.d} {...hair} opacity={1 - f} style={dash(drawn(at, 0.8))} />
          </g>
        );
      })}
      <path d={DOT} fill="url(#fthumb-hatch-dot)" opacity={drawn(2.35, 0.5) * (1 - f)} />
      <path d={DOT} fill={ORANGE} opacity={f} />
      <path d={DOT} {...hair} stroke={ORANGE} opacity={1 - f} style={dash(drawn(1.95, 0.6))} />

      {/* The measurements. */}
      {BARS.map(([a, b], i) => (
        <rect
          key={a}
          x={a}
          y={BAR_TOP}
          width={b - a}
          height={(BAR_BOTTOM - BAR_TOP) * drawn(2.45 + i * 0.1, 0.7) * (1 - rubbed(2, N))}
          fill={GREEN}
          fillOpacity={0.26}
        />
      ))}
      {BRACKETS.map((d, i) => (
        <path key={i} d={d} {...hair} strokeOpacity={0.8} strokeLinejoin="round" strokeLinecap="round" style={dash(drawn(2.65 + i * 0.1, 0.7) * (1 - rubbed(1, N)))} />
      ))}
      {LABELS.map((l) => (
        <text
          key={l.text.join() + l.x}
          x={l.x}
          y={l.y}
          textAnchor={l.align ?? "middle"}
          dominantBaseline={l.hang ? "hanging" : "central"}
          fill={GREEN}
          opacity={drawn(l.at, 0.5) * (1 - rubbed(0, N))}
          style={{ fontFamily: "var(--font-grotesk, system-ui), system-ui, sans-serif", fontSize: LABEL_SIZE, fontWeight: 500 }}
        >
          {l.text.map((t, j) => (
            <tspan key={t} x={l.x} dy={j === 0 ? 0 : LABEL_SIZE * 1.3}>
              {t}
            </tspan>
          ))}
        </text>
      ))}
    </g>
  );
}

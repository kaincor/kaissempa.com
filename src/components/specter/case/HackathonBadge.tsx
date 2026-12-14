"use client";

import { Oswald } from "next/font/google";
import { useId } from "react";

const oswald = Oswald({ weight: ["500", "600", "700"], subsets: ["latin"], display: "swap" });

/** Pressed into the gold: the rim's lettering, its stars, the year. */
const INK = "#3a2a16";
/** The lettering's size and spacing. Letter spacing adds a space after the
 *  last letter too; half of it is given back so the line sits centred. */
const SIZE = 16.5;
const TRACK = 2.2;
/** The circle the lettering stands on, and the middle of its top arc. */
const ARC = 80.5;
const MID = Math.PI * ARC * 0.5;

/**
 * The 2nd place medal from the Pear VC + OpenAI hackathon, after the gilded
 * coins in Kai's Badge Reference: a gold rim with the sponsors' names pressed
 * round the top; a dark face with the place standing tall between two sprigs
 * of laurel; a slim gold foot carrying the year; and three stars under it all.
 *
 * Drawn on a 200 unit square; size it with the wrapper. `shown` sends a single
 * shine across it, once.
 */
export default function HackathonBadge({ shown, style }: { shown: boolean; style?: React.CSSProperties }) {
  const id = useId().replace(/:/g, "");
  const u = (name: string) => `${id}-${name}`;
  const ref = (name: string) => `url(#${u(name)})`;

  const FACE = 76;
  // The lettering runs over the top on this circle, reading left to right.
  const top = `M ${100 - ARC} 100 A ${ARC} ${ARC} 0 0 1 ${100 + ARC} 100`;

  return (
    <div style={{ position: "relative", aspectRatio: "1", ...style }}>
      <svg viewBox="0 0 200 200" width="100%" height="100%" style={{ display: "block", overflow: "visible" }} role="img" aria-label="2nd place, Pear VC + OpenAI hackathon, 2024">
        <defs>
          {/* Gilded gold, pale and buttery, as in the reference. */}
          <linearGradient id={u("rim")} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor="#f6e2b8" />
            <stop offset="0.45" stopColor="#e2c28e" />
            <stop offset="0.75" stopColor="#c9a46c" />
            <stop offset="1" stopColor="#e8cc9a" />
          </linearGradient>
          <linearGradient id={u("gold")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f8e6bf" />
            <stop offset="0.55" stopColor="#e4c591" />
            <stop offset="1" stopColor="#c8a066" />
          </linearGradient>
          <linearGradient id={u("foot")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#efd6a6" />
            <stop offset="1" stopColor="#d2ad74" />
          </linearGradient>
          <radialGradient id={u("face")} cx="0.5" cy="0.4" r="0.65">
            <stop offset="0" stopColor="#3d3428" />
            <stop offset="1" stopColor="#1e1a14" />
          </radialGradient>
          {/* Raised gold on the dark face: a soft shadow under each piece. */}
          <filter id={u("lift")} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1.2" stdDeviation="1" floodColor="#000" floodOpacity="0.6" />
          </filter>
          <clipPath id={u("in")}>
            <circle cx="100" cy="100" r={FACE} />
          </clipPath>
          <path id={u("top")} d={top} />
        </defs>

        {/* The coin: a dark edge, the broad gold rim, a fine line, the face. */}
        <circle cx="100" cy="100" r="99.5" fill="#4a3720" />
        <circle cx="100" cy="100" r="98" fill={ref("rim")} />
        <circle cx="100" cy="100" r="96.4" fill="none" stroke="#fff3d6" strokeOpacity="0.55" strokeWidth="0.8" />
        <circle cx="100" cy="100" r={FACE + 2.2} fill="#8d6c3e" />
        <circle cx="100" cy="100" r={FACE + 1} fill="#5a4325" />
        <circle cx="100" cy="100" r={FACE} fill={ref("face")} />

        {/* The names round the top as one evenly spaced line, centred. */}
        <text className={oswald.className} style={{ fontWeight: 700 }} fontSize={SIZE} letterSpacing={TRACK} fill={INK}>
          <textPath href={`#${u("top")}`} startOffset={MID + TRACK / 2} textAnchor="middle">
            PEAR VC + OPENAI
          </textPath>
        </text>
        {/* Three stars under the face, as in the reference. */}
        <Star x={100} y={188} r={8.2} fill={INK} />
        <Star x={82} y={186.2} r={6.4} fill={INK} />
        <Star x={118} y={186.2} r={6.4} fill={INK} />

        {/* The slim gold foot of the face, carrying the year. */}
        <g clipPath={ref("in")}>
          <rect x="0" y="139" width="200" height="40" fill={ref("foot")} />
          <rect x="0" y="139" width="200" height="1" fill="#fff1d2" opacity="0.7" />
          <rect x="0" y="136" width="200" height="3" fill="#000" opacity="0.25" />
        </g>
        <text x={100 + 1.8 / 2} y="163.8" textAnchor="middle" fontSize="19.5" letterSpacing="1.8" fill={INK} className={oswald.className} style={{ fontWeight: 600 }}>
          2024
        </text>

        {/* The place, standing tall, its sides cut in darker gold. The 2 and
            its nd are centred together. */}
        <g className={oswald.className} style={{ fontWeight: 500 }} textAnchor="middle">
          {[3, 2.2, 1.4].map((d) => (
            <text key={d} x={100 + d * 0.35} y={114 + d} fill={d === 3 ? "#120e09" : "#9b7442"}>
              <Place />
            </text>
          ))}
          <text x="100" y="114" fill={ref("gold")}>
            <Place />
          </text>
        </g>

        <g filter={ref("lift")}>
          <Sprig fill={ref("gold")} />
          <g transform="translate(200 0) scale(-1 1)">
            <Sprig fill={ref("gold")} />
          </g>
        </g>
      </svg>

      {/* One shine across the coin when it first comes into view. */}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", pointerEvents: "none", mixBlendMode: "screen" }}>
        <div
          style={{
            position: "absolute",
            top: "-25%",
            bottom: "-25%",
            width: "45%",
            left: 0,
            background: "linear-gradient(100deg, transparent 0%, rgba(255,240,205,0) 20%, rgba(255,240,205,0.55) 50%, rgba(255,240,205,0) 80%, transparent 100%)",
            transform: `translateX(${shown ? 260 : -120}%) rotate(18deg)`,
            transition: shown ? "transform 1.5s cubic-bezier(0.45, 0, 0.25, 1) 0.9s" : "none",
          }}
        />
      </div>
    </div>
  );
}

/** "2nd": a tall 2, a small nd raised beside it. */
function Place() {
  return (
    <>
      <tspan fontSize="68" letterSpacing="-0.5">
        2
      </tspan>
      <tspan fontSize="18" dy="-37">
        nd
      </tspan>
    </>
  );
}

function Star({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const k = i % 2 ? r * 0.45 : r;
    return `${(x + k * Math.cos(a)).toFixed(2)},${(y + k * Math.sin(a)).toFixed(2)}`;
  });
  return <polygon points={pts.join(" ")} fill={fill} />;
}

/**
 * The left sprig of laurel, as the reference draws them: a slender stem
 * bowed like a bracket beside the place, small leaves in pairs climbing it
 * to a single leaf at the tip. The right one is its mirror.
 */
function Sprig({ fill }: { fill: string }) {
  // A wide circle round the place, so the stem only bows gently and clears it.
  const cx = 100;
  const cy = 88;
  const r = 45;
  const from = 146;
  const to = 214;
  const n = 6;
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  };
  const leaves = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.4) / n;
    const deg = from + (to - from) * t;
    const [x, y] = at(deg);
    // Along the stem toward its tip, which climbs as the angle grows.
    const along = deg + 90;
    const s = 1.1 - t * 0.25;
    for (const side of [-1, 1]) {
      // The outer leaf splays wider than the inner, as on a laurel.
      const tilt = along + side * (side < 0 ? 42 : 28);
      leaves.push(
        <ellipse key={`${i}${side}`} cx={0} cy={-4.4 * s} rx={1.9 * s} ry={4.6 * s} fill={fill} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(tilt + 90).toFixed(1)})`} />,
      );
    }
  }
  const [x0, y0] = at(from);
  const [x1, y1] = at(to + 3);
  return (
    <g>
      <path d={`M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`} fill="none" stroke={fill} strokeWidth="1.2" strokeLinecap="round" />
      {leaves}
      <ellipse cx={0} cy={-4.4} rx={1.8} ry={4.6} fill={fill} transform={`translate(${x1.toFixed(2)} ${y1.toFixed(2)}) rotate(${(to + 3 + 180).toFixed(1)})`} />
    </g>
  );
}

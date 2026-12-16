"use client";

import Link from "next/link";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DOTS as ALL_DOTS, DOT_CLIPS, WORD, WORD_DOT } from "./fortuna-thumb/scene";

/**
 * About a third of Hana's dots (20 of 61), picked at random once (a fixed
 * seed, so it is the same set on every load) across all three groups, so the
 * scene keeps its spread with far less motion, plus a few of the orange and
 * green ones put back (by their index in the scene), so the colour holds.
 */
const RESTORED = new Set([14, 43, 17, 49]);
type SceneDot = (typeof ALL_DOTS)[number];
/** The kept dots, each with its index in the scene (what the depth sets below go by). */
const DOTS: { i: number; dot: SceneDot }[] = ALL_DOTS.map((dot, i) => ({ i, dot })).filter(({ i }) => {
  if (RESTORED.has(i)) return true;
  let x = ((i + 1) * 2654435761) ^ 32;
  x = Math.imul(x ^ (x >>> 16), 2246822507);
  x = Math.imul(x ^ (x >>> 13), 3266489909);
  x ^= x >>> 16;
  return (x >>> 0) % 1000 < 300;
});

/**
 * Depth of field. The phones and the wordmark are the plane in focus; each
 * dot sits in front of it, on it, or behind it (by its index in the scene,
 * picked by eye). Dots on the plane stay crisp. Dots behind it go soft. Dots
 * in front go bigger and softer still, drawn over the phones.
 *
 * All of it is radial gradients, never a blur filter, so nothing is
 * repainted while the dots drift; the rings behind are blurred ahead of time.
 */
const NEAR = new Set([16, 41, 43, 52]);
/** The soft dots drawn over the phones. 52 has the same softness but stays behind them, where it started. */
const OVER = new Set([16, 41, 43]);
const FAR = new Set([4, 15, 30, 55, 58, 60]);
const GREY = "#32443e";

/** A colour with an alpha, as 8-digit hex. */
const tint = (hex: string, a: number) => hex + Math.round(Math.min(1, a) * 255).toString(16).padStart(2, "0");

/** How a dot is drawn at its depth: its size against Hana's, and its fill. */
function lens(i: number, colour: string): { grow: number; background: string } {
  const a = colour === GREY ? 0.149 : 1;
  // In front of the plane: bigger and softer still than the dots behind it
  if (NEAR.has(i)) return { grow: 2.4, background: `radial-gradient(circle closest-side, ${tint(colour, a * 0.55)} 0%, ${tint(colour, a * 0.3)} 45%, ${tint(colour, 0)} 100%)` };
  if (FAR.has(i)) return { grow: 1.5, background: `radial-gradient(circle closest-side, ${tint(colour, a * 0.75)} 0%, ${tint(colour, a * 0.45)} 45%, ${tint(colour, 0)} 100%)` };
  return { grow: 1, background: tint(colour, a) };
}

/**
 * The Fortuna thumbnail, rebuilt from the Hana scene it used to embed.
 *
 * One to one with that scene: the same images, the dots where Hana had them
 * drifting to the same places at the same pace, the rings turning twice
 * every hundred seconds, and the two phones springing up on hover with
 * Hana's own spring settings.
 *
 * Plain elements rather than an iframe, which settles three old problems.
 * The live scene cost frames on every scroll past it, measured, however early
 * it was loaded — compositing a cross-origin canvas is not free. A click
 * inside a cross-origin frame never reaches the page, so opening the case
 * study needed a focus-watching workaround that did not work on touch at all.
 * And it was 2.3MB; this is about 220KB of images.
 *
 * Sized in container units: the box is the scene's 2:1, so one scene unit is
 * 100cqw / 2400 at any width, and everything — the drift included — scales
 * with it. Every animation is a transform on its own element, so the
 * compositor runs them without repainting anything.
 */

/** A length in scene units, as a share of the box's width. */
const u = (n: number) => `${(n / 24).toFixed(4)}cqw`;

/**
 * The phones: where each sits, at rest and hovered. Hana grows both by 1.16,
 * turns them a couple of degrees further, and moves them up and right.
 */
const PHONES = [
  {
    key: "splash",
    src: "/fortuna/thumb/phone-splash.webp",
    w: 875,
    h: 1312,
    x: 610.45,
    y: 600,
    rotate: -8,
    hover: { x: 66.72, y: -19.04, rotate: -6.055 },
    spring: { stiffness: 80, damping: 10, mass: 1, velocity: 5 },
  },
  {
    key: "app",
    src: "/fortuna/thumb/phone-app.webp",
    w: 875,
    h: 1310,
    x: 784.5,
    y: 694,
    rotate: 10,
    hover: { x: 75, y: 0, rotate: 12 },
    spring: { stiffness: 60, damping: 7, mass: 1, velocity: 0 },
  },
];
const HOVER_SCALE = 1.16;

export default function FortunaThumb({ href, label }: { href: string; label: string }) {
  const reduced = useReducedMotion();
  const box = useRef<HTMLAnchorElement>(null);
  const [hover, setHover] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  // Whether the wordmark has been seen. The box is watched, not the word's
  // own path: Safari doesn't report an SVG path's intersection reliably, so a
  // path watching for itself never arrived on an iPhone and the word stayed
  // invisible.
  const [seen, setSeen] = useState(false);

  // The drift and the rings stop where they are while the box is off screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(el);
    const once = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          once.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    once.observe(el);
    return () => {
      io.disconnect();
      once.disconnect();
    };
  }, []);

  const playState: CSSProperties = { animationPlayState: onScreen ? "running" : "paused" };

  return (
    <Link
      ref={box}
      href={href}
      aria-label={label}
      // Hover only from a mouse; a tap goes straight through to the page.
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      style={{ position: "absolute", inset: 0, display: "block", containerType: "inline-size", background: "#f1f1f1" }}
    >
      {/* The rings. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/fortuna/thumb/rings-soft.webp"
        alt=""
        draggable={false}
        className="fthumb-rings"
        style={{ ...abs(702 - 854, 783 - 854, 1708, 1708), ...playState }}
      />

      {/* The dots on the plane and behind it, in Hana's three groups, each clipped to its own box. */}
      {DOT_CLIPS.map(([cx, cy, cw, ch], g) => (
        <div key={g} style={{ ...abs(cx, cy, cw, ch), overflow: "hidden" }}>
          {DOTS.map(({ i, dot }) => (dot[0] === g && !OVER.has(i) ? <Dot key={i} i={i} dot={dot} ox={cx} oy={cy} playState={playState} /> : null))}
        </div>
      ))}

      {/* The wordmark. It fades up into place the first time the box comes
          into view, just behind the box's own arrival, and its orange dot
          lands a beat after the word. */}
      <svg
        viewBox="0 0 1021 204"
        aria-hidden="true"
        style={{ ...abs(1146, 477.5, 1021, 204), overflow: "visible" }}
      >
        <motion.path
          d={WORD}
          fill="#69bd45"
          initial={reduced ? false : { opacity: 0, y: 26 }}
          animate={seen || reduced ? { opacity: 1, y: 0 } : undefined}
          transition={{ delay: 0.35, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d={WORD_DOT}
          fill="#ff8100"
          initial={reduced ? false : { opacity: 0, scale: 0.4 }}
          animate={seen || reduced ? { opacity: 1, scale: 1 } : undefined}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          transition={{ delay: 0.85, type: "spring", stiffness: 380, damping: 16 }}
        />
      </svg>

      {/* The phones, the app in front of the splash. */}
      {PHONES.map((p) => (
        <Phone key={p.key} phone={p} up={hover && !reduced} />
      ))}

      {/* The bokeh, in front of everything. Unclipped, so the big discs aren't cut by Hana's group boxes. */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {DOTS.map(({ i, dot }) => (OVER.has(i) ? <Dot key={i} i={i} dot={dot} ox={0} oy={0} playState={playState} /> : null))}
      </div>
    </Link>
  );
}

/**
 * One phone, sprung between rest and hovered.
 *
 * Driven the way Hana drives it: one spring from 0 to 1 with every property
 * read off it, rather than a spring per property. That is what Hana's
 * velocity means — a kick to the whole transition — and it keeps position,
 * turn and size arriving together.
 */
function Phone({ phone: p, up }: { phone: (typeof PHONES)[number]; up: boolean }) {
  const k = useMotionValue(0);
  useEffect(() => {
    const controls = up
      ? animate(k, 1, { type: "spring", ...p.spring })
      : animate(k, 0, { type: "spring", stiffness: p.spring.stiffness, damping: p.spring.damping, mass: p.spring.mass });
    return () => controls.stop();
  }, [up, k, p.spring]);
  const x = useTransform(k, (v) => u(p.hover.x * v));
  const y = useTransform(k, (v) => u(p.hover.y * v));
  const rotate = useTransform(k, (v) => p.rotate + (p.hover.rotate - p.rotate) * v);
  const scale = useTransform(k, (v) => 1 + (HOVER_SCALE - 1) * v);
  return (
    <motion.div style={{ ...abs(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h), x, y, rotate, scale }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.src} alt="" draggable={false} style={{ width: "100%", height: "100%", display: "block" }} />
    </motion.div>
  );
}

/** One dot, drawn for its depth, drifting where Hana had it drift. Placed against its group's box at (ox, oy). */
function Dot({ i, dot, ox, oy, playState }: { i: number; dot: SceneDot; ox: number; oy: number; playState: CSSProperties }) {
  const [, x, y, d, colour, tx, ty, ms] = dot;
  const { grow, background } = lens(i, colour);
  const size = d * grow;
  return (
    <span
      className={ms ? "fthumb-dot" : undefined}
      style={{
        ...abs(x - size / 2 - ox, y - size / 2 - oy, size, size),
        borderRadius: "50%",
        background,
        ...(ms && tx !== null && ty !== null
          ? ({ "--dx": u(tx - x), "--dy": u(ty - y), animationDuration: `${ms}ms`, ...playState } as CSSProperties)
          : null),
      }}
    />
  );
}

/** Absolutely placed in scene units. */
function abs(x: number, y: number, w: number, h: number): CSSProperties {
  return { position: "absolute", left: u(x), top: u(y), width: u(w), height: u(h), maxWidth: "none" };
}

"use client";

import { Syne } from "next/font/google";
import { useEffect, useRef } from "react";
import MacBook from "@/components/specter/case/MacBook";

/** A stand-in typeface for the wordmark until Kai picks one. */
const syne = Syne({ weight: "700", subsets: ["latin"], display: "swap" });

/**
 * Astra's thumbnail. It opens on the game itself, a slice of the footage
 * filling the card. Then the camera pulls back: the footage is the screen of
 * a laptop, which settles left of centre showing the footage's full height,
 * and "Astra" slides out rightwards from behind it. The laptop stays on show
 * for most of the loop; at the end "Astra" tucks back behind the lid, the
 * footage loops, and the camera pushes back into the screen.
 *
 * Everything runs off the video's own clock, so the zoom always lines up with
 * the footage, and the loop's seam falls while the laptop is small. Without a
 * video (VIDEO is null) a placeholder plays on a clock of its own.
 */
/**
 * Kai's own capture of the browser build, with the "Press h for help." line
 * cropped off the top and the last 0.6s crossfaded into the first, so the
 * clip loops without a seam.
 */
const VIDEO: { mp4: string; webm?: string; poster?: string } | null = { mp4: "/astra/thumb.mp4", poster: "/astra/thumb-poster.webp" };
/** The placeholder's length, standing in for the clip's. */
const PLACEHOLDER_S = 19.6;

/**
 * Seconds into the clip. The clip opens on the game filling the card; two
 * seconds in, the camera pulls slowly back to the laptop over ten, and stays
 * there. In the clip's last moments it pushes back into the screen, so the
 * loop opens on the game again.
 */
const OUT_AT = 2;
const OUT_S = 10;
const IN_S = 1.8;
/** "Astra" slides out from behind the laptop once it has settled… */
const WORD_AT = OUT_AT + OUT_S + 0.2;
const WORD_S = 1.4;
/** …and tucks back behind it just before the push in. */
const TUCK_S = 0.9;
/** How far it travels: from fully behind the lid to its place. */
const SLIDE_CQW = 36;

/** The drawing's size and its screen rectangle (from MacBook). */
const VW = 1216;
const VH = 735;
const SCR = { x: 124.5, y: 18, w: 967, h: 628 };

/** Zoomed out: the laptop's width, as a share of the card's, and its centre. */
const OUT = { w: 0.56, cx: 0.355, cy: 0.5 };
/** Zoomed in, the screen overshoots the card a little so no bezel shows. */
const BLEED = 1.015;

/** How much larger the laptop is zoomed in than out. */
const K = BLEED / (OUT.w * (SCR.w / VW));
/** The laptop's box, laid out at its zoomed-in size (as a share of the card). */
const BOX_W = OUT.w * K;
const ASPECT = VH / VW;
/** The screen's centre in the laptop's own box. */
const ORIGIN = { x: (SCR.x + SCR.w / 2) / VW, y: (SCR.y + SCR.h / 2) / VH };

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 4;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
/** The lid's right edge, as a share of the card, with the laptop pulled back. */
const LID_RIGHT = OUT.cx - OUT.w / 2 + OUT.w * (1103.5 / VW);

/** 0 is inside the screen, 1 is pulled all the way back. */
function zoomAt(t: number, d: number) {
  if (t < OUT_AT) return 0;
  if (t > d - IN_S) return 1 - easeInOut(clamp01((t - (d - IN_S)) / IN_S));
  return easeInOut(clamp01((t - OUT_AT) / OUT_S));
}

/** 0 is tucked behind the laptop, 1 is out in its place. */
function wordAt(t: number, d: number) {
  if (t < WORD_AT) return 0;
  const tuck = d - IN_S - TUCK_S;
  if (t > tuck) return 1 - easeInOut(clamp01((t - tuck) / TUCK_S));
  return easeOut(clamp01((t - WORD_AT) / WORD_S));
}

export default function AstraThumb() {
  const host = useRef<HTMLDivElement>(null);
  const laptop = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const placeholder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = (t: number, d: number) => {
      const z = zoomAt(t, d);
      // Scale on a log curve, so the zoom reads as one steady move.
      const s = Math.exp(Math.log(1 / K) * z);
      // Where the screen's centre sits: the card's centre zoomed in, the laptop's spot zoomed out.
      const cx = 0.5 + (OUT.cx - 0.5) * z;
      const cy = 0.5 + (OUT.cy - 0.5) * z;
      if (laptop.current) {
        laptop.current.style.left = `${(cx - ORIGIN.x * BOX_W) * 100}%`;
        // The card is always 2:1, so the box's height is its width times twice the aspect.
        laptop.current.style.top = `${(cy - ORIGIN.y * ASPECT * BOX_W * 2) * 100}%`;
        laptop.current.style.transform = `scale(${s})`;
      }
      if (word.current) {
        const w = wordAt(t, d);
        word.current.style.transform = `translate(calc(-50% - ${((1 - w) * SLIDE_CQW).toFixed(3)}cqw), -54%)`;
        word.current.style.opacity = String(Math.min(1, w * 1.6));
      }
      if (placeholder.current) placeholder.current.style.backgroundPosition = `${(t / d) * 100}% 50%`;
    };

    if (reduced) {
      video.current?.pause();
      paint(WORD_AT + WORD_S + 1, PLACEHOLDER_S);
      return;
    }

    let raf = 0;
    let running = false;
    // The placeholder's clock, from the top of the loop, so the card opens on the game.
    let base = performance.now();
    let pausedAt = 0;
    let started = false;

    const frame = () => {
      const v = video.current;
      if (v && v.readyState >= 2 && v.duration) paint(v.currentTime, v.duration);
      else if (!v) paint(((performance.now() - base) / 1000) % PLACEHOLDER_S, PLACEHOLDER_S);
      raf = requestAnimationFrame(frame);
    };

    const play = () => {
      if (running) return;
      running = true;
      const v = video.current;
      if (v) {
        v.play().catch(() => {});
      } else if (started) base += performance.now() - pausedAt;
      started = true;
      raf = requestAnimationFrame(frame);
    };
    const pause = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      video.current?.pause();
      pausedAt = performance.now();
    };

    paint(0, PLACEHOLDER_S);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), { threshold: 0.1 });
    io.observe(el);
    return () => {
      io.disconnect();
      pause();
    };
  }, []);

  return (
    <div
      ref={host}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        containerType: "size",
        background: "radial-gradient(70% 90% at 35% 55%, #1a1d2b 0%, #0a0b10 60%, #050507 100%)",
      }}
    >
      <div
        ref={laptop}
        style={{
          position: "absolute",
          width: `${BOX_W * 100}%`,
          transformOrigin: `${ORIGIN.x * 100}% ${ORIGIN.y * 100}%`,
          transform: "scale(1)",
        }}
      >
        <MacBook bare>
          {VIDEO ? (
            <video
              ref={video}
              muted
              loop
              playsInline
              preload="auto"
              poster={VIDEO.poster}
              aria-hidden
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
            >
              {VIDEO.webm ? <source src={VIDEO.webm} type="video/webm" /> : null}
              <source src={VIDEO.mp4} type="video/mp4" />
            </video>
          ) : (
            <div
              ref={placeholder}
              aria-hidden
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                color: "rgba(255,255,255,0.55)",
                font: "500 28px/1 system-ui",
                letterSpacing: "0.2em",
                background: "linear-gradient(100deg, #24304f, #6a4c7d 25%, #d98a6a 45%, #3c5f7a 70%, #1c2a44) 0 50% / 300% 100%",
              }}
            >
              FOOTAGE
            </div>
          )}
        </MacBook>
      </div>

      {/* "Astra" comes out from behind the lid: it is cut off at the lid's edge. */}
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${LID_RIGHT * 100}%)`, pointerEvents: "none" }}>
        <div
          ref={word}
          className={syne.className}
          style={{
            position: "absolute",
            // Centred in the room the laptop leaves on the right.
            left: `${((OUT.cx + OUT.w / 2 + 1) / 2) * 100}%`,
            top: "50%",
            transform: `translate(calc(-50% - ${SLIDE_CQW}cqw), -54%)`,
            fontSize: "15cqh",
            letterSpacing: "0.01em",
            color: "#f4f1ea",
            opacity: 0,
            pointerEvents: "none",
          }}
        >
          Astra
        </div>
      </div>
    </div>
  );
}

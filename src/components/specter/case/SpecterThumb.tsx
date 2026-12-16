"use client";

import { Liter } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { VoiceDither, type GlowMode } from "@/components/specter/voice-glow";
import { timeWords, voiceLevel } from "@/components/specter/lib/audio/synthVoice";
import HackathonBadge from "@/components/specter/case/HackathonBadge";

const liter = Liter({ weight: "400", subsets: ["latin"], display: "swap" });

/**
 * Specter's thumbnail, after Kai's reference (assets/Case Studies/Specter/
 * Specter Thumbnail Reference 2.mov): the voice box floats tilted in space,
 * bobbing gently, its near top-left corner a touch out of focus. The cursor
 * comes in and clicks its voice button, and the box settles flat against the
 * screen, a touch smaller, now a live product: it listens, it thinks, and
 * Specter speaks, its words arriving above the box. The cursor comes back and
 * clicks the X: the words fade, the box goes back to "Ask me anything…" and
 * lifts off into its tilt, and the cursor comes round again.
 *
 * One clock, stopped while off screen. The cursor aims at the button where it
 * actually is on screen, measured each frame, so the tilt can't throw it off.
 * Everything is sized in the card's width, so it scales with the thumbnail.
 */
const AT = {
  cursorIn: 0.5,
  click: 2.4,
  think: 5.0,
  speak: 6.8,
  /** Specter's last word. */
  said: 12.2,
  /** The cursor comes back and closes the session on the X. */
  closeIn: 12.4,
  close: 13.7,
  loop: 16.4,
};
/** How long the box takes to settle flat, and to lift back into its tilt. */
const FLATTEN_S = 1.1;
const LIFT_S = 1.6;
/** The bob: one slow breath up and down, four to a loop so it never jumps. */
const BOB_S = AT.loop / 4;
/** Flat against the screen, the box sits a touch smaller. */
const FLAT_SCALE = 0.95;

type Phase = "idle" | "listening" | "thinking" | "speaking";

const ASK = timeWords("Can you walk me through what section four point two commits us to on board seats".split(" "), 11);
const ASK_MS = ASK.reduce((n, w) => n + w.ms, 0);

const REPLY = "Hey, I’m Specter, an AI-powered web platform designed to help lawyers and legal professionals prepare for negotiation.".split(" ");
const REPLY_T = timeWords(REPLY, 23);
/** Specter's reply, stretched or squeezed to fit between speak and said. */
const REPLY_MS = REPLY_T.reduce((n, w) => n + w.ms, 0);
const REPLY_RATE = REPLY_MS / ((AT.said - AT.speak) * 1000);
/** When each word starts, in seconds from the start of speaking. */
const REPLY_AT = REPLY_T.reduce<number[]>((a, w, i) => [...a, i ? a[i - 1] + REPLY_T[i - 1].ms / 1000 / REPLY_RATE : 0], []);

function phaseAt(t: number): Phase {
  if (t < AT.click) return "idle";
  if (t < AT.think) return "listening";
  if (t < AT.speak) return "thinking";
  if (t < AT.close) return "speaking";
  return "idle";
}

const easeOut = (u: number) => 1 - (1 - u) ** 3;
const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const clamp01 = (u: number) => Math.min(1, Math.max(0, u));

/** 1 is fully tilted, 0 flat against the screen. */
function tiltAt(t: number) {
  if (t < AT.click) return 1;
  if (t < AT.close) {
    // Settles with a whisper of overshoot, like it was pressed into place.
    const u = clamp01((t - AT.click) / FLATTEN_S);
    const e = easeOut(u);
    return 1 - e - 0.04 * Math.sin(Math.PI * u) * (1 - u);
  }
  return easeInOut(clamp01((t - AT.close) / LIFT_S));
}

export default function SpecterThumb() {
  const host = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const blur = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const clock = useRef(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [said, setSaid] = useState(0);
  /** The badge sweeps in the first time the thumbnail comes on screen. */
  const [shown, setShown] = useState(false);
  const phaseRef = useRef<Phase>("idle");
  const saidRef = useRef(0);

  const level = () => {
    const t = clock.current;
    const p = phaseRef.current;
    const now = performance.now();
    if (p === "listening") {
      let ms = ((t - AT.click) * 1000) % ASK_MS;
      for (let i = 0; i < ASK.length; i++) {
        if (ms < ASK[i].ms) return voiceLevel(ASK[i], ms, now, i / ASK.length);
        ms -= ASK[i].ms;
      }
      return 0.02;
    }
    if (p === "speaking") {
      let ms = (t - AT.speak) * 1000 * REPLY_RATE;
      for (let i = 0; i < REPLY_T.length; i++) {
        if (ms < REPLY_T[i].ms) return voiceLevel(REPLY_T[i], ms, now, i / REPLY_T.length) * 0.85;
        ms -= REPLY_T[i].ms;
      }
      return 0.02;
    }
    return 0;
  };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (t: number) => {
      const p = phaseAt(t);
      if (p !== phaseRef.current) {
        phaseRef.current = p;
        setPhase(p);
      }
      const n = p === "speaking" ? REPLY_AT.filter((a) => t - AT.speak >= a).length : 0;
      if (n !== saidRef.current) {
        saidRef.current = n;
        setSaid(n);
      }

      // The tilt: the top-left corner turned toward us, bobbing gently.
      const k = tiltAt(t);
      const bob = Math.sin((2 * Math.PI * t) / BOB_S);
      if (box.current)
        box.current.style.transform =
          `translateY(${(-2.4 * k + 0.7 * bob * k).toFixed(3)}cqw) scale(${(FLAT_SCALE + (1 - FLAT_SCALE) * k).toFixed(4)}) perspective(60cqw) ` +
          `rotateX(${((14 + 2 * bob) * k).toFixed(2)}deg) rotateY(${((18 - 1.5 * bob) * k).toFixed(2)}deg) rotateZ(${(-4 * k).toFixed(2)}deg)`;
      if (blur.current) blur.current.style.opacity = k.toFixed(3);
      if (words.current) words.current.style.opacity = String(t < AT.close ? 1 : clamp01(1 - (t - AT.close) / 0.5));

      // The cursor glides onto the button wherever the tilt has put it,
      // presses it, then drifts off and fades: once to start Specter
      // listening, and once on the X to close it when Specter has spoken.
      const c = cursor.current;
      const hb = host.current?.getBoundingClientRect();
      const bb = button.current?.getBoundingClientRect();
      if (c && hb && bb && hb.width) {
        const cq = hb.width / 100;
        const tx = (bb.left + bb.width * 0.55 - hb.left) / cq;
        const ty = (bb.top + bb.height * 0.5 - hb.top) / cq;
        const [start, at] = t < AT.closeIn ? [AT.cursorIn, AT.click] : [AT.closeIn, AT.close];
        const e = easeInOut(clamp01((Math.min(t, at) - start) / (at - 0.1 - start)));
        const from = { x: tx - 6, y: 52 };
        const drift = easeOut(clamp01((t - at - 0.3) / 1.4));
        const x = from.x + (tx - from.x) * e + drift * 5;
        const y = from.y + (ty - from.y) * e + drift * 7;
        const press = t > at - 0.08 && t < at + 0.12 ? 0.85 : 1;
        const o = t < start ? 0 : t < start + 0.3 ? (t - start) / 0.3 : t > at + 0.6 ? clamp01(1 - (t - at - 0.6) / 0.6) : 1;
        // The arrow's tip sits a little in from the corner of its box.
        c.style.transform = `translate(${x - 0.43}cqw, ${y - 0.27}cqw) scale(${press})`;
        c.style.opacity = o.toFixed(2);
      }
    };
    if (reduced) {
      clock.current = AT.said + 0.1;
      draw(clock.current);
      setShown(true);
      return;
    }
    draw(0);
    let raf = 0;
    let last = performance.now();
    let visible = false;
    const io = new IntersectionObserver(
      ([en]) => {
        visible = en.isIntersecting;
        if (visible) setShown(true);
      },
      { threshold: 0.1 },
    );
    if (host.current) io.observe(host.current);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!visible) return;
      clock.current = (clock.current + dt) % AT.loop;
      draw(clock.current);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const mode: GlowMode = phase;
  const text = phase === "idle" ? "Ask me anything…" : phase === "listening" ? "Listening…" : phase === "thinking" ? "Thinking…" : "Specter is speaking…";
  const round = {
    position: "absolute",
    bottom: "2.2cqw",
    width: "4.6cqw",
    height: "4.6cqw",
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    background: "rgba(255,255,255,0.07)",
    border: "0.15cqw solid rgba(255,255,255,0.05)",
    color: "#cdcdcd",
  } as const;

  return (
    <div ref={host} className={liter.className} style={{ position: "absolute", inset: 0, background: "#000", containerType: "inline-size", overflow: "hidden" }} aria-hidden>
      {/* Specter's words, arriving above the box and centred on it. */}
      <div
        ref={words}
        style={{ position: "absolute", left: "21cqw", width: "58cqw", bottom: "30.5cqw", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.8cqw", padding: "0 3cqw", textAlign: "center" }}
      >
        <div style={{ fontSize: "0.9cqw", letterSpacing: "0.08em", textTransform: "uppercase", color: "#7c86ff", opacity: said ? 1 : 0, transition: "opacity 0.4s ease" }}>Specter</div>
        <p style={{ margin: 0, fontSize: "1.55cqw", lineHeight: 1.5, letterSpacing: "-0.01em", color: "#ececec", textWrap: "balance" }}>
          {REPLY.map((w, i) => (
            <span key={i} style={{ opacity: i < said ? 1 : 0, filter: i < said ? "none" : "blur(0.3cqw)", transition: "opacity 0.35s ease, filter 0.35s ease" }}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>

      <div
        ref={box}
        style={{
          position: "absolute",
          left: "21cqw",
          top: "21cqw",
          width: "58cqw",
          height: "19cqw",
          borderRadius: "3.6cqw",
          background: "#1a1a1a",
          boxShadow: "inset 0 0 0 0.12cqw #262626, 0 3cqw 8cqw rgba(0,0,0,0.6)",
          overflow: "hidden",
          transformOrigin: "50% 50%",
          willChange: "transform",
        }}
      >
        <VoiceDither level={level} mode={mode} lean={phase === "listening" ? 0.5 : 0} sensitivity={1.15} cell={4} className="pointer-events-none absolute inset-0" />
        <div style={{ position: "absolute", left: "2.6cqw", top: "2.2cqw", fontSize: "2.3cqw", color: "#8f8f8f", letterSpacing: "-0.01em" }}>{text}</div>
        <div style={{ ...round, left: "2.2cqw" }}>
          <Plus />
        </div>
        {phase === "idle" ? (
          <div ref={button} style={{ ...round, right: "2.2cqw" }}>
            <Wave />
          </div>
        ) : (
          <>
            <div style={{ ...round, right: "8cqw" }}>
              <Mic />
            </div>
            <div ref={button} style={{ ...round, right: "2.2cqw" }}>
              <Cross />
            </div>
          </>
        )}
        {/* The near corner, a touch out of focus while the box is tilted toward us. */}
        <div
          ref={blur}
          style={{
            position: "absolute",
            inset: 0,
            backdropFilter: "blur(0.22cqw)",
            WebkitBackdropFilter: "blur(0.22cqw)",
            maskImage: "radial-gradient(120% 140% at 0% 0%, #000 0%, rgba(0,0,0,0.5) 30%, transparent 55%)",
            WebkitMaskImage: "radial-gradient(120% 140% at 0% 0%, #000 0%, rgba(0,0,0,0.5) 30%, transparent 55%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* The hackathon medal, in the top right corner. */}
      <HackathonBadge shown={shown} style={{ position: "absolute", top: "2.6cqw", right: "2.6cqw", width: "11cqw", ...fadeIn(shown, 0.35) }} />
      <div ref={cursor} style={{ position: "absolute", left: 0, top: 0, width: "2.6cqw", transformOrigin: "10% 10%", opacity: 0 }}>
        <svg viewBox="0 0 24 24" width="100%" style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 0.2cqw 0.4cqw rgba(0,0,0,0.5))" }}>
          <path d="M4 2.5v17.2l4.7-4.4 3.1 6.9 3-1.3-3.1-6.8h6.4L4 2.5z" fill="#fff" stroke="#000" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

const icon = { width: "42%", height: "42%" } as const;
function Plus() {
  return (
    <svg viewBox="0 0 12 12" style={icon} fill="none">
      <path d="M6 1.5v9M1.5 6h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function Cross() {
  return (
    <svg viewBox="0 0 12 12" style={icon} fill="none">
      <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
function Mic() {
  return (
    <svg viewBox="0 0 16 16" style={{ width: "48%", height: "48%" }} fill="none">
      <rect x="5.75" y="1.75" width="4.5" height="8" rx="2.25" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.25" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
function Wave() {
  return (
    <svg viewBox="0 0 16 16" style={{ width: "48%", height: "48%" }} fill="none">
      <path d="M3 6.5v3M6 4v8M9 2.5v11M12 5v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** A fade and a small rise, once, a beat apart for the mark and the name. */
function fadeIn(on: boolean, delay: number): React.CSSProperties {
  return {
    opacity: on ? 1 : 0,
    transform: on ? "none" : "translateY(1.2cqw)",
    transition: `opacity 0.8s ease ${delay + 0.1}s, transform 1s cubic-bezier(0.22, 1, 0.36, 1) ${delay + 0.1}s`,
  };
}

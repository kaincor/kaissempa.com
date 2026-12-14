"use client";

import { Liter } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { VoiceDither, type GlowMode } from "@/components/specter/voice-glow";
import { timeWords, voiceLevel } from "@/components/specter/lib/audio/synthVoice";
import { Mark } from "@/components/specter/shell/Mark";
import HackathonBadge from "@/components/specter/case/HackathonBadge";

const liter = Liter({ weight: "400", subsets: ["latin"], display: "swap" });

/**
 * Specter's thumbnail, after Kai's reference (assets/Case Studies/Specter):
 * the Specter mark and name over the voice box on black, the box turned in
 * space, and a cursor that clicks its
 * voice button. The box listens, the dither rising along its foot, then
 * thinks, the beam sweeping, then listens again; and all the while it turns
 * from a steep angle to nearly flat, and back as the loop comes round.
 *
 * One clock, stopped while off screen. Everything is sized in the box's
 * container width, so it scales with the thumbnail.
 */
const LOOP = 7.4;
/** The box's turn runs on its own, slower wave: two loops for one swing. */
const TURN = LOOP * 2;
const AT = { click: 1.25, think: 3.5, listenAgain: 6.0, fadeOut: 6.75 };

type Phase = "idle" | "listening" | "thinking";

const SPEECH = timeWords("Can you walk me through what section four point two commits us to on board seats".split(" "), 11);
const SPEECH_MS = SPEECH.reduce((n, w) => n + w.ms, 0);

function phaseAt(t: number): Phase {
  if (t < AT.click) return "idle";
  if (t < AT.think) return "listening";
  if (t < AT.listenAgain) return "thinking";
  return "listening";
}

export default function SpecterThumb() {
  const host = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const clock = useRef(0);
  const [phase, setPhase] = useState<Phase>("idle");
  /** The lockup fades in the first time the thumbnail comes on screen. */
  const [shown, setShown] = useState(false);
  const phaseRef = useRef<Phase>("idle");

  const level = () => {
    const t = clock.current;
    if (phaseRef.current !== "listening") return 0;
    let ms = (((t - AT.click) * 1000) % SPEECH_MS + SPEECH_MS) % SPEECH_MS;
    for (let i = 0; i < SPEECH.length; i++) {
      if (ms < SPEECH[i].ms) return voiceLevel(SPEECH[i], ms, performance.now(), i / SPEECH.length) * (t > AT.listenAgain ? 0.6 : 1);
      ms -= SPEECH[i].ms;
    }
    return 0.02;
  };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (t: number, turn: number) => {
      const p = phaseAt(t);
      if (p !== phaseRef.current) {
        phaseRef.current = p;
        setPhase(p);
      }
      // The turn, leaning left: steep, easing nearly flat, and back, on one
      // slow wave across two loops.
      const k = 0.18 + 0.82 * (0.5 + 0.5 * Math.cos((2 * Math.PI * turn) / TURN));
      if (box.current)
        box.current.style.transform = `perspective(60cqw) rotateX(${(16 * k).toFixed(2)}deg) rotateY(${(20 * k).toFixed(2)}deg) rotateZ(${(-5 * k).toFixed(2)}deg)`;
      // The cursor glides onto the voice button, presses it, and drifts off
      // under the box; it fades out before the loop starts over.
      if (cursor.current) {
        const u = Math.min(1, t / AT.click);
        const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
        const drift = Math.max(0, t - AT.click - 0.25);
        const x = 58 + (73.5 - 58) * e + Math.min(drift, 1.2) * 4;
        const y = 98 + (72.9 - 98) * e + Math.min(drift, 1.2) * 14;
        const press = t > AT.click - 0.08 && t < AT.click + 0.12 ? 0.85 : 1;
        const o = t < 0.25 ? t / 0.25 : t > AT.fadeOut ? Math.max(0, 1 - (t - AT.fadeOut) / 0.4) : 1;
        cursor.current.style.transform = `translate(${x}cqw, ${y * 0.5}cqw) scale(${press})`;
        cursor.current.style.opacity = o.toFixed(2);
      }
    };
    draw(reduced ? AT.think + 0.6 : 0, reduced ? TURN / 2 : 0);
    if (reduced) {
      setShown(true);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let visible = false;
    let turn = 0;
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
      clock.current = (clock.current + dt) % LOOP;
      turn = (turn + dt) % TURN;
      draw(clock.current, turn);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const mode: GlowMode = phase === "idle" ? "idle" : phase;
  const text = phase === "idle" ? "Ask me anything…" : phase === "thinking" ? "Thinking…" : "Listening…";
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
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "4cqw" }}>
        {/* The lockup: the mark and the name, as the app's own intro sets them. */}
        {/* The name is sized so its capital S stands as tall as the mark. */}
        <div style={{ display: "flex", alignItems: "center", gap: "2cqw", color: "#f5f5f5" }}>
          <Mark size={0} style={{ height: "6.4cqw", width: "auto", ...fadeIn(shown, 0) }} />
          <span style={{ fontSize: "8.9cqw", letterSpacing: "-0.025em", lineHeight: 1, ...fadeIn(shown, 0.15) }}>Specter</span>
        </div>
        <div
          ref={box}
          style={{
            position: "relative",
            width: "58cqw",
            height: "19cqw",
            borderRadius: "3.6cqw",
            background: "#1a1a1a",
            border: "0.12cqw solid #262626",
            overflow: "hidden",
            boxShadow: "0 3cqw 8cqw rgba(0,0,0,0.6)",
            willChange: "transform",
          }}
        >
          <VoiceDither level={level} mode={mode} lean={phase === "listening" ? 0.5 : 0} sensitivity={1.15} cell={4} className="pointer-events-none absolute inset-0" />
          <div style={{ position: "absolute", left: "2.6cqw", top: "2.2cqw", fontSize: "2.3cqw", color: "#8f8f8f", letterSpacing: "-0.01em" }}>{text}</div>
          <div style={{ ...round, left: "2.2cqw" }}>
            <Plus />
          </div>
          {phase === "idle" ? (
            <div style={{ ...round, right: "2.2cqw" }}>
              <Wave />
            </div>
          ) : (
            <>
              <div style={{ ...round, right: "8cqw" }}>
                <Mic />
              </div>
              <div style={{ ...round, right: "2.2cqw" }}>
                <Cross />
              </div>
            </>
          )}
        </div>
      </div>
      {/* The hackathon medal, in the top right corner. */}
      <HackathonBadge shown={shown} style={{ position: "absolute", top: "3cqw", right: "3cqw", width: "15cqw", ...fadeIn(shown, 0.35) }} />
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

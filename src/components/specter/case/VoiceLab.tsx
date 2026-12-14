"use client";

import { useEffect, useRef, useState } from "react";
import { VoiceDither, type GlowMode } from "@/components/specter/voice-glow";
import { timeWords, voiceLevel, type WordTiming } from "@/components/specter/lib/audio/synthVoice";

/**
 * The visualiser on its own, going back and forth between Specter's two
 * states: speaking, the dither leaning left with Specter's speech curve (a
 * line timed word by word, by its syllables, and paused at its punctuation),
 * and thinking, the beam sweeping. Round and round, with nothing to press.
 */
const LINE =
  "We can move on the board seats, but not on the split. Sixty forty reflects what GTI brings to the table, and our shareholders won't support anything less.";
const THINK_MS = 3200;

const WORDS: WordTiming[] = timeWords(LINE.split(" "), 3);
const SPEAK_MS = WORDS.reduce((n, w) => n + w.ms, 0) + 500;
const CYCLE_MS = SPEAK_MS + THINK_MS;

type Who = "speaking" | "thinking";

export default function VoiceLab() {
  const start = useRef(0);
  const [who, setWho] = useState<Who>("speaking");

  // One clock for the loop; the label follows it.
  useEffect(() => {
    start.current = performance.now();
    const id = setInterval(() => {
      const t = (performance.now() - start.current) % CYCLE_MS;
      setWho(t < SPEAK_MS ? "speaking" : "thinking");
    }, 100);
    return () => clearInterval(id);
  }, []);

  const level = () => {
    const now = performance.now();
    let t = (now - start.current) % CYCLE_MS;
    if (t >= SPEAK_MS) return 0;
    for (let i = 0; i < WORDS.length; i++) {
      if (t < WORDS[i].ms) return voiceLevel(WORDS[i], t, now, i / WORDS.length);
      t -= WORDS[i].ms;
    }
    return 0.02;
  };

  const mode: GlowMode = who;

  return (
    <div style={{ borderRadius: 20, border: "1px solid #262626", background: "#161616", padding: "clamp(16px, 3vw, 24px)" }}>
      <div className="relative mx-auto h-32 max-w-2xl overflow-hidden rounded-3xl border border-[#262626] bg-[#1a1a1a]">
        <VoiceDither level={level} mode={mode} lean={who === "speaking" ? -0.6 : 0} sensitivity={1.1} className="pointer-events-none absolute inset-0" />
        <p className="absolute top-4 left-5 text-[15px] text-[#8f8f8f]" aria-live="off">
          {who === "speaking" ? "Specter is speaking…" : "Specter is thinking…"}
        </p>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { VoiceDither, type GlowMode } from "@/components/specter/voice-glow";
import { useMicLevel } from "@/components/specter/lib/audio/useMicLevel";
import { timeWords, voiceLevel, type WordTiming } from "@/components/specter/lib/audio/synthVoice";

/**
 * The visualiser on its own, to play with: Specter talking (it leans left),
 * you talking (it leans right), Specter thinking (the beam), or your own
 * mic. Without a mic, the talking is Specter's own speech curve: a line
 * timed word by word, by its syllables, and paused at its punctuation, read
 * round and round.
 */
type Who = "counsel" | "you" | "thinking" | "mic";

const LINES = {
  counsel:
    "We can move on the board seats, but not on the split. Sixty forty reflects what GTI brings to the table, and our shareholders won't support anything less.",
  you: "Then let's talk about what EPS brings. The storage patents alone change the valuation, and fifty-five forty-five is where that leaves us.",
};

function speech(text: string, seed: number) {
  const words = text.split(" ");
  const timings: WordTiming[] = timeWords(words, seed);
  const total = timings.reduce((n, w) => n + w.ms, 0) + 900;
  return { timings, total };
}

export default function VoiceLab() {
  const [who, setWho] = useState<Who>("counsel");
  const mic = useMicLevel();
  const whoRef = useRef(who);
  whoRef.current = who;
  const tracks = useRef({ counsel: speech(LINES.counsel, 3), you: speech(LINES.you, 7) });
  const start = useRef(0);

  useEffect(() => {
    start.current = performance.now();
  }, [who]);

  // Leaving the mic switches it off.
  useEffect(() => {
    if (who !== "mic" && mic.status === "live") mic.stop();
  }, [who, mic]);

  const level = () => {
    const w = whoRef.current;
    if (w === "mic") return mic.getLevel();
    if (w === "thinking") return 0;
    const { timings, total } = tracks.current[w];
    const now = performance.now();
    let t = (now - start.current) % total;
    for (let i = 0; i < timings.length; i++) {
      if (t < timings[i].ms) return voiceLevel(timings[i], t, now, i / timings.length);
      t -= timings[i].ms;
    }
    return 0.02;
  };

  const mode: GlowMode = who === "thinking" ? "thinking" : who === "mic" ? (mic.status === "live" ? "listening" : "idle") : "speaking";
  const lean = who === "counsel" ? -0.6 : who === "you" ? 0.6 : 0;
  const micBlocked = mic.status === "denied" || mic.status === "unavailable";

  const choose = async (next: Who) => {
    setWho(next);
    if (next === "mic" && mic.status !== "live") await mic.start();
  };

  const OPTIONS: { id: Who; label: string }[] = [
    { id: "counsel", label: "Specter speaking" },
    { id: "you", label: "You speaking" },
    { id: "thinking", label: "Thinking" },
    { id: "mic", label: micBlocked ? "Mic blocked" : "Your mic" },
  ];

  return (
    <div style={{ borderRadius: 20, border: "1px solid #262626", background: "#161616", padding: "clamp(16px, 3vw, 24px)" }}>
      <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Who's talking">
        {OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={who === o.id}
            disabled={o.id === "mic" && micBlocked}
            onClick={() => void choose(o.id)}
            className={`rounded-full px-3.5 py-1.5 text-[13px] transition-colors disabled:opacity-40 ${
              who === o.id ? "bg-[#f5f5f5] font-medium text-[#121212]" : "border border-[#262626] text-[#cdcdcd] hover:bg-[#222222]"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div className="relative mx-auto mt-5 h-32 max-w-2xl overflow-hidden rounded-3xl border border-[#262626] bg-[#1a1a1a]">
        <VoiceDither level={level} mode={mode} lean={lean} sensitivity={1.1} className="pointer-events-none absolute inset-0" />
        <p className="absolute top-4 left-5 text-[15px] text-[#8f8f8f]" aria-live="polite">
          {who === "counsel"
            ? "Specter is speaking…"
            : who === "you"
              ? "Listening to you"
              : who === "thinking"
                ? "Specter is thinking…"
                : mic.status === "live"
                  ? "Listening…"
                  : mic.status === "requesting"
                    ? "Waiting for your mic…"
                    : "Mic off"}
        </p>
      </div>
    </div>
  );
}

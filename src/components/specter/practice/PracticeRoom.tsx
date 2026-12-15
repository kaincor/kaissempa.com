"use client";

import { useEffect, useRef, useState } from "react";
import { VoiceDither, type GlowMode } from "@/components/specter/voice-glow";
import { useMicLevel, type MicStatus } from "@/components/specter/lib/audio/useMicLevel";
import { persona, practiceScript } from "@/components/specter/lib/data/practice";
import { useScriptPlayer, type Phase, type Stage } from "./useScriptPlayer";
import { Transcript } from "./Transcript";
import { Mark } from "@/components/specter/shell/Mark";
import { DocumentsReady } from "./DocumentsReady";
import { ScrollReveal } from "@/components/specter/motion/ScrollReveal";

/** In a loop, how long the outcome stays up before the negotiation starts over. */
const LOOP_REST_MS = 5000;
/** In a loop, how long the landing screen (the mark and the name) stays up before anything is said. */
const LOOP_INTRO_MS = 1800;

/**
 * `loop` turns the room into a showcase: the negotiation plays by itself
 * from the moment it's first on screen and starts over after the outcome,
 * after a moment on the landing screen (just the mark and the name), with no
 * note about the documents, no buttons, and no keys.
 */
export function PracticeRoom({
  className = "flex h-[calc(100dvh-9rem)] min-h-[32rem] flex-col md:h-auto md:min-h-0 md:flex-1",
  loop = false,
}: { className?: string; loop?: boolean } = {}) {
  const mic = useMicLevel();
  const root = useRef<HTMLDivElement>(null);
  const micLive = mic.status === "live";
  const player = useScriptPlayer(practiceScript, { micLive, getMicLevel: mic.getLevel });
  const [docsNoteOpen, setDocsNoteOpen] = useState(true);
  // Each pass of the loop gets a fresh transcript, so the landing screen comes back centred
  const [pass, setPass] = useState(0);
  const { phase, turnIndex, wordsShown, stage } = player;

  const speaker = phase === "running" ? practiceScript[turnIndex]?.speaker : undefined;

  const glowMode: GlowMode = phase !== "running" ? (micLive ? "listening" : "idle") : stage === "between" ? "idle" : stage;
  // Counsel sits to the left, you to the right; the dither leans toward whoever has the floor
  const glowLean = phase !== "running" || stage === "thinking" ? 0 : speaker === "you" ? 0.6 : -0.6;

  // The loop holds on the landing screen once the room is on screen, then
  // plays; a while after each outcome it goes back to the landing screen.
  const { start, reset } = player;
  useEffect(() => {
    if (!loop || phase !== "intro" || !root.current) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([en]) => {
        clearTimeout(t);
        if (en.isIntersecting) t = setTimeout(start, LOOP_INTRO_MS);
      },
      { threshold: 0.25 },
    );
    io.observe(root.current);
    return () => {
      clearTimeout(t);
      io.disconnect();
    };
  }, [loop, phase, start]);
  useEffect(() => {
    if (!loop || phase !== "done") return;
    const t = setTimeout(() => {
      reset();
      setPass((n) => n + 1);
    }, LOOP_REST_MS);
    return () => clearTimeout(t);
  }, [loop, phase, reset]);

  useEffect(() => {
    if (loop) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        setDocsNoteOpen(false);
        return;
      }
      if (e.code !== "Space" || e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      player.skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [player, loop]);

  const begin = async (withMic: boolean) => {
    if (withMic) await mic.start();
    player.start();
  };

  return (
    <ScrollReveal className={className}>
      <h1 className="sr-only">Practice</h1>

      <div ref={root} className="relative min-h-0 flex-1">
        {loop ? (
          // The landing screen is the top of the transcript: it rises as the conversation comes in
          <Transcript key={pass} script={practiceScript} phase={phase} turnIndex={turnIndex} wordsShown={wordsShown} stage={stage} onRestart={reset} still header={<Landing />} />
        ) : phase === "intro" ? (
          <Intro micStatus={mic.status} onBegin={begin} />
        ) : (
          <Transcript script={practiceScript} phase={phase} turnIndex={turnIndex} wordsShown={wordsShown} stage={stage} onRestart={player.reset} still={loop} />
        )}
      </div>

      <div data-reveal className="relative mx-auto mt-4 w-full max-w-2xl shrink-0">
        {!loop && <DocumentsReady open={docsNoteOpen && phase === "intro"} onClose={() => setDocsNoteOpen(false)} />}
        <div className="relative z-10 h-32 overflow-hidden rounded-3xl border border-[#262626] bg-[#1a1a1a]">
          <VoiceDither level={player.getLevel} mode={glowMode} lean={glowLean} sensitivity={1.1} className="pointer-events-none absolute inset-0" />
          <Dock
            phase={phase}
            stage={stage}
            speaker={speaker}
            micStatus={mic.status}
            onToggleMic={() => (micLive ? mic.stop() : void mic.start())}
            onEnd={() => {
              mic.stop();
              player.reset();
            }}
          />
        </div>
      </div>
    </ScrollReveal>
  );
}

/** The loop's landing screen: the mark and the name, before anything is said. */
function Landing() {
  return (
    <div className="pb-4 text-center">
      <div className="flex justify-center">
        <Mark size={36} blinkDelay={-2.4} />
      </div>
      <h2 className="mt-4 text-2xl font-semibold tracking-tight">{persona.name}</h2>
    </div>
  );
}

function Intro({ micStatus, onBegin }: { micStatus: ReturnType<typeof useMicLevel>["status"]; onBegin: (withMic: boolean) => void }) {
  return (
    <div className="absolute inset-0 flex overflow-y-auto py-6">
      <div className="m-auto w-full max-w-md text-center">
        <div data-reveal className="flex justify-center">
          <Mark size={36} blinkDelay={-2.4} />
        </div>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight">{persona.name}</h2>

        <div data-reveal className="mt-5 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => onBegin(false)}
            className="w-full rounded-full bg-[#f5f5f5] px-4 py-2 text-sm font-medium text-[#121212] transition-opacity hover:opacity-90 sm:w-auto"
          >
            Watch the demo
          </button>
          <button
            type="button"
            onClick={() => onBegin(true)}
            className="w-full rounded-full border border-[#262626] px-4 py-2 text-sm text-[#f5f5f5] transition-colors hover:bg-[#222222] sm:w-auto"
          >
            Read your lines aloud
          </button>
        </div>
        <p className="mx-auto mt-4 max-w-sm text-xs leading-5 text-[#8f8f8f]">
          {micStatus === "denied"
            ? "Microphone blocked. The demo will play without it."
            : `${persona.name}'s replies are scripted. Your mic only moves the visualiser and your own lines, and the audio never leaves your browser.`}
        </p>
      </div>
    </div>
  );
}

function Dock({
  phase,
  stage,
  speaker,
  micStatus,
  onToggleMic,
  onEnd,
}: {
  phase: Phase;
  stage: Stage;
  speaker?: "counsel" | "you";
  micStatus: MicStatus;
  onToggleMic: () => void;
  onEnd: () => void;
}) {
  const micLive = micStatus === "live";
  const micBlocked = micStatus === "denied" || micStatus === "unavailable";
  const status =
    phase === "intro"
      ? micLive
        ? "Listening…"
        : "Ready when you are"
      : phase === "done"
        ? "Negotiation closed"
        : stage === "thinking"
          ? `${persona.name} is thinking…`
          : stage === "listening"
            ? "Your turn. Read the line aloud"
            : speaker === "you"
              ? "Listening to you"
              : `${persona.name} is speaking…`;

  // Nothing to end until a session is running or the mic is on
  const canEnd = phase !== "intro" || micLive;

  return (
    <div className="relative flex h-full flex-col justify-between p-4">
      <p className="px-1 text-[15px] text-[#8f8f8f]" aria-live="polite">
        {status}
      </p>
      <div className="flex items-center justify-between gap-2">
        <a href="https://specter-ten-teal.vercel.app/" target="_blank" rel="noreferrer" aria-label="Upload documents" title="Upload documents" className={`${ROUND} group size-9`}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className="transition-transform duration-200 group-hover:rotate-90">
            <path d="M6 1.5v9M1.5 6h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </a>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMic}
            disabled={micBlocked || micStatus === "requesting"}
            aria-pressed={micLive}
            aria-label={micLive ? "Turn microphone off" : "Turn microphone on"}
            title={micBlocked ? "Microphone isn't available" : undefined}
            className={`${ROUND} size-9 ${micLive ? "bg-white/[0.14] text-[#f5f5f5]" : ""} ${micStatus === "requesting" ? "animate-pulse" : ""}`}
          >
            <MicIcon off={!micLive} />
          </button>
          <button type="button" onClick={onEnd} disabled={!canEnd} aria-label="End session" className={`${ROUND} size-9`}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
              <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

const ROUND =
  "flex items-center justify-center rounded-full border border-white/5 bg-white/[0.06] text-[#cdcdcd] backdrop-blur-sm transition-colors hover:bg-white/10 disabled:pointer-events-none disabled:opacity-40";

function MicIcon({ off }: { off: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect x="5.75" y="1.75" width="4.5" height="8" rx="2.25" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.25" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {off && <path d="M2.5 2.5l11 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
    </svg>
  );
}

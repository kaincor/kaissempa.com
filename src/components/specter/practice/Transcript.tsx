"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Turn } from "@/components/specter/lib/data/practice";
import { persona, practiceOutcome } from "@/components/specter/lib/data/practice";
import type { Phase, Stage } from "./useScriptPlayer";

type Props = {
  script: Turn[];
  phase: Phase;
  turnIndex: number;
  wordsShown: number;
  stage: Stage;
  onRestart: () => void;
  /** A looping showcase: no buttons, nothing to press. */
  still?: boolean;
  /**
   * Shown above the first line, part of the transcript. It starts in the
   * middle of the panel, then rises with the conversation and scrolls away.
   */
  header?: ReactNode;
};

/** How close to the bottom counts as "at the latest line", in pixels. */
const STICK_PX = 48;
/** A scroll this soon after a wheel, touch, key or pointer press is the reader's, not ours. */
const USER_SCROLL_MS = 400;
/** The least room under the latest line, in pixels (the list's usual bottom padding). */
const FLOOR_PX = 64;

export function Transcript({ script, phase, turnIndex, wordsShown, stage, onRestart, still = false, header }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLLIElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  // With a header: the panel's height, the header's, and the lines' under it.
  const [size, setSize] = useState({ box: 0, head: 0, lines: 0 });
  // Follow the newest words only while the reader is at the bottom. Scrolling up to reread
  // pauses it; scrolling back down, or the jump button, picks it up again.
  const [following, setFollowing] = useState(true);
  const followingRef = useRef(true);
  const lastUserInput = useRef(0);

  const follow = (on: boolean) => {
    followingRef.current = on;
    setFollowing(on);
  };

  const toLatest = (behavior: ScrollBehavior) => {
    const el = scrollRef.current;
    // Scroll only this panel. scrollIntoView would also drag the page along with it
    el?.scrollTo({ top: el.scrollHeight, behavior });
  };

  useLayoutEffect(() => {
    if (!header) return;
    const box = scrollRef.current;
    const head = headRef.current;
    const list = listRef.current;
    if (!box || !head || !list) return;
    const measure = () => {
      // The lines' height: from under the header to the bottom of the last item
      const last = list.lastElementChild as HTMLElement | null;
      const lines = last && last !== head ? last.offsetTop + last.offsetHeight - (head.offsetTop + head.offsetHeight) : 0;
      const next = { box: box.clientHeight, head: head.offsetHeight, lines };
      setSize((was) => (was.box === next.box && was.head === next.head && was.lines === next.lines ? was : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    [box, head, list].forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [header]);

  // Following the latest line keeps the end of the list at the panel's bottom,
  // so the header's place is set by how much sits under it. Before anything is
  // said, the room under it centres it; as lines arrive that room gives way at
  // half their pace, so the header starts rising with the first words and
  // carries on until it scrolls out of sight.
  const centred = Math.max(FLOOR_PX, (size.box - size.head) / 2);
  const under = header ? Math.max(FLOOR_PX, centred - size.lines / 2) : FLOOR_PX;

  useLayoutEffect(() => {
    if (header && size.box) toLatest("auto");
    // Only when the panel is first measured: from then on it follows smoothly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [header, size.box > 0]);

  useEffect(() => {
    if (followingRef.current) toLatest("smooth");
  }, [turnIndex, wordsShown, phase, under]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_PX;
    if (atBottom) {
      if (!followingRef.current) follow(true);
    } else if (followingRef.current && performance.now() - lastUserInput.current < USER_SCROLL_MS) {
      follow(false);
    }
  };
  const markUserInput = () => {
    lastUserInput.current = performance.now();
  };

  const visible = phase === "intro" ? [] : script.slice(0, Math.min(turnIndex + 1, script.length));

  return (
    <div className="absolute inset-0">
      <div
        ref={scrollRef}
        onScroll={onScroll}
        onWheel={markUserInput}
        onTouchMove={markUserInput}
        onPointerDown={markUserInput}
        onKeyDown={markUserInput}
        className="h-full overflow-y-auto overscroll-contain [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_88%,transparent)]"
      >
        <ol
          ref={listRef}
          className={`mx-auto flex w-full max-w-2xl flex-col gap-6 ${header ? "" : "pt-[22vh] pb-16"}`}
          style={header ? { paddingTop: size.box, paddingBottom: under } : undefined}
          aria-live="polite"
        >
          {header && (
            <li ref={headRef} className="word-in">
              {header}
            </li>
          )}
          {visible.map((turn, i) => {
            const isCurrent = i === turnIndex && phase === "running";
            const isCounsel = turn.speaker === "counsel";
            const words = turn.text.split(" ");

            // Opposing counsel's current line only shows what's been said.
            // Your current line shows in full, faint, so you can read it aloud.
            if (isCurrent && isCounsel && wordsShown === 0) {
              return stage === "thinking" ? (
                <li key={turn.id} className="flex items-center gap-2 text-sm text-[#8f8f8f]">
                  <span className="text-[#7c86ff]">{persona.name}</span>
                  <ThinkingDots />
                </li>
              ) : null;
            }

            const age = turnIndex - i;
            // Older lines dim while you follow along, and come back to full when you scroll up to reread them
            const fade = phase === "done" || !following ? "opacity-90" : age >= 3 ? "opacity-35" : age === 2 ? "opacity-55" : "opacity-100";

            return (
              <li key={turn.id} className={`transition-opacity duration-700 ${isCurrent ? "opacity-100" : fade}`}>
                <p className={`mb-1.5 text-[11px] tracking-wide uppercase ${isCounsel ? "text-[#7c86ff]" : "text-[#ffa06b]"}`}>{isCounsel ? persona.name : "You"}</p>
                <p className="text-base font-medium leading-relaxed tracking-tight text-balance md:text-lg">
                  {isCurrent
                    ? words.map((word, w) =>
                        w < wordsShown ? (
                          <span key={w} className="word-in">
                            {word}{" "}
                          </span>
                        ) : isCounsel ? null : (
                          <span key={w} className="text-[#8f8f8f]/50">
                            {word}{" "}
                          </span>
                        ),
                      )
                    : turn.text}
                </p>
                {isCurrent && !isCounsel && turn.coaching && <p className="mt-2 text-sm text-[#8f8f8f]">{turn.coaching}</p>}
              </li>
            );
          })}

          {phase === "done" && (
            <li className="word-in rounded-2xl border border-[#262626] bg-[#1a1a1a] p-6">
              <p className="text-[11px] tracking-wide text-[#8f8f8f] uppercase">Outcome</p>
              <p className="mt-2 text-5xl font-semibold tracking-tight">{practiceOutcome.split}</p>
              <p className="mt-1 text-sm text-emerald-300">{practiceOutcome.verdict}</p>
              <ul className="mt-4 grid gap-1.5 text-sm text-[#cdcdcd] sm:grid-cols-2">
                {practiceOutcome.terms.map((term) => (
                  <li key={term}>· {term}</li>
                ))}
              </ul>
              {!still && (
                <div className="mt-6 flex flex-wrap gap-2">
                  <button type="button" onClick={onRestart} className="rounded-full bg-[#f5f5f5] px-4 py-2 text-sm font-medium text-[#121212] transition-opacity hover:opacity-90">
                    Practice again
                  </button>
                  <a
                    href="https://specter-ten-teal.vercel.app/results"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-[#262626] px-4 py-2 text-sm text-[#f5f5f5] transition-colors hover:bg-[#222222]"
                  >
                    Compare the simulated runs
                  </a>
                </div>
              )}
            </li>
          )}
        </ol>
      </div>

      {!still && !following && phase === "running" && (
        <button
          type="button"
          onClick={() => {
            follow(true);
            toLatest("smooth");
          }}
          className="word-in absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/5 bg-[#1a1a1a]/80 px-3.5 py-1.5 text-sm text-[#cdcdcd] shadow-lg backdrop-blur-md transition-colors hover:bg-[#222222]"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
            <path d="M6 2v8M2.5 6.5 6 10l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Jump to latest
        </button>
      )}
    </div>
  );
}

function ThinkingDots() {
  return (
    <span className="inline-flex gap-1" aria-label="thinking">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-1 animate-pulse rounded-full bg-[#8f8f8f]" style={{ animationDelay: `${i * 160}ms` }} />
      ))}
    </span>
  );
}

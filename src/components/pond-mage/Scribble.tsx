"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * A caption written in by hand, like a note jotted beside the picture: each
 * word is uncovered left to right as the pen reaches it, line after line,
 * at writing pace. Like the headings' roses, it writes itself again each
 * time it comes back into view.
 *
 * Kept light: one clip-path animation per word (theme.css, .pm-write), set
 * going by a class, with each word's delay from how many letters come
 * before it. Nothing runs once it's written.
 */

/** Seconds per letter, and the most a long caption may take in all. */
const PER_CHAR = 0.028;
const MAX = 2.4;

export default function Scribble({ text, style, as: Tag = "p" }: { text: string; style?: CSSProperties; as?: "p" | "figcaption" }) {
  const still = !!useReducedMotion();
  const host = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el || still) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.9) setOn(true);
        else if (!e.isIntersecting) setOn(false);
      },
      { threshold: [0, 0.9], rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  const words = text.split(" ");
  const pace = Math.min(PER_CHAR, MAX / Math.max(1, text.length));
  // Each word starts when the pen has written every letter before it.
  const starts = words.map((_, i) => words.slice(0, i).reduce((n, w) => n + w.length + 1, 0) * pace);

  return (
    <Tag ref={host as never} aria-label={text} className={still ? undefined : on ? "pm-write on" : "pm-write"} style={style}>
      {words.map((w, i) => {
        const delay = starts[i];
        return (
          <span key={i} aria-hidden="true">
            <span style={{ animationDelay: `${delay.toFixed(3)}s`, animationDuration: `${Math.max(0.12, w.length * pace * 1.4).toFixed(3)}s` }}>{w}</span>
            {i < words.length - 1 ? " " : null}
          </span>
        );
      })}
    </Tag>
  );
}

"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The Specter page's text entrance: a fade and a small lift, once, as each
 * piece scrolls into view. Pieces that arrive together, like a heading and
 * the paragraphs under it, take turns a beat apart, so the text comes in as
 * a cascade. The wait is capped, so a fast scroll never leaves text sitting
 * invisible in a long queue.
 */
const BEAT = 0.09;
const MOST = 0.36;
let next = 0;

function turn() {
  const now = performance.now() / 1000;
  const at = Math.max(now, next);
  next = at + BEAT;
  return Math.min(at - now, MOST);
}

export default function Stagger({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  const [delay, setDelay] = useState<number | null>(null);
  // Its turn is taken the moment it's seen.
  useEffect(() => {
    if (seen) setDelay((d) => d ?? turn());
  }, [seen]);
  if (reduced) return <>{children}</>;
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      animate={delay !== null ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: delay ?? 0 }}
    >
      {children}
    </motion.div>
  );
}

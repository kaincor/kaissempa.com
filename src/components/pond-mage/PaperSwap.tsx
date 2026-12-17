"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

type Sheet = { src: string; w: number; h: number; alt: string };

/**
 * Two sheets of paper, one on top of the other, taking turns in front:
 * every three seconds the one behind slides out past the front one's edge
 * and back in over it, as if picked up and laid on top. Hovering the sheet
 * in front holds it there; clicking does nothing. It waits while off screen.
 */

const EVERY = 3000;
const SLIDE = 0.9;

/** At rest, the one in front and the one behind. */
const FRONT = { x: "0%", y: "0%", rotate: -1.5, scale: 1 };
const BACK = { x: "9%", y: "-5%", rotate: 3.5, scale: 0.9 };

export default function PaperSwap({ sheets, widths }: { sheets: [Sheet, Sheet]; widths: [string, string] }) {
  const still = !!useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [turns, setTurns] = useState(0);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (still || held || !seen) return;
    const t = setTimeout(() => {
      setFront((f) => 1 - f);
      setTurns((n) => n + 1);
    }, EVERY);
    return () => clearTimeout(t);
  }, [front, held, seen, still]);

  return (
    <div ref={host} style={{ position: "relative", width: "100%", aspectRatio: "5 / 4" }}>
      {sheets.map((s, i) => {
        const isFront = i === front;
        // The first layout is placed, not slid; after that each change slides.
        const moving = turns > 0;
        return (
          <motion.div
            key={s.src}
            initial={false}
            animate={
              isFront
                ? moving
                  ? { x: [BACK.x, "62%", FRONT.x], y: [BACK.y, "-2%", FRONT.y], rotate: [BACK.rotate, 6, FRONT.rotate], scale: [BACK.scale, 0.96, FRONT.scale], zIndex: [1, 1, 3, 3] }
                  : { ...FRONT, zIndex: 3 }
                : moving
                  ? { x: [FRONT.x, "-14%", BACK.x], y: [FRONT.y, "2%", BACK.y], rotate: [FRONT.rotate, -4, BACK.rotate], scale: [FRONT.scale, 0.94, BACK.scale], zIndex: [3, 3, 1, 1] }
                  : { ...BACK, zIndex: 1 }
            }
            transition={{ duration: SLIDE, ease: [0.45, 0, 0.25, 1], zIndex: { duration: SLIDE, times: [0, 0.5, 0.5001, 1] } }}
            onPointerEnter={() => isFront && setHeld(true)}
            onPointerMove={() => isFront && !held && setHeld(true)}
            onPointerLeave={() => isFront && setHeld(false)}
            style={{ position: "absolute", left: "50%", top: "50%", width: widths[i], marginLeft: `calc(${widths[i]} / -2)`, translate: "0 -50%" }}
          >
            <Image
              src={s.src}
              alt={s.alt}
              width={s.w}
              height={s.h}
              sizes="(max-width: 700px) 90vw, 620px"
              quality={85}
              style={{
                width: "100%",
                height: "auto",
                display: "block",
                filter: "drop-shadow(4px 12px 14px rgba(8, 2, 14, 0.5)) drop-shadow(0 2px 3px rgba(8, 2, 14, 0.35))",
              }}
            />
          </motion.div>
        );
      })}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/**
 * The mark's pixels, burning: the cells behind the head trail off to the left
 * like a flame. Every row keeps the slots it already spans (from its leftmost
 * cell to the one against the head), so the logo's outline never changes;
 * only which slots are lit does.
 *
 * Each step, every row moves one slot to the left. The slot against the head
 * is fed new flame, and a cell has a small chance of going out on each hop,
 * so the fire is thick at the head and thins as it trails away. Now and then
 * a slot flickers on its own. It starts from the logo as drawn, stops off
 * screen, and stays still for anyone who prefers less motion.
 */

/** Steps a second. */
const FPS = 4;
/** How likely the slot against the head lights on each step. */
const FEED = 0.72;
/** How likely a cell survives each hop to the left. */
const KEEP = 0.9;
/** How likely any slot flips on its own on a step. */
const FLICKER = 0.03;

type Slot = { d: string; on: boolean };

/** Parses the mark's cells (bottom-left x, bottom y, 43 tall, 42.5 wide, slanted 7.5) into rows of slots. */
function slotsFrom(cells: string[]): Slot[][] {
  const parsed = cells.map((d) => {
    const [, x, y] = d.match(/^M([\d.]+) ([\d.]+)/)!.map(Number);
    return { x, y };
  });
  const ys = [...new Set(parsed.map((c) => c.y))].sort((a, b) => a - b);
  return ys.map((y) => {
    const row = parsed.filter((c) => c.y === y).map((c) => c.x);
    const min = Math.min(...row);
    const max = Math.max(...row);
    const slots: Slot[] = [];
    for (let x = min; x <= max + 0.1; x += 43) {
      slots.push({ d: `M${x} ${y}L${x + 7.5} ${y - 43}H${x + 50}L${x + 42.5} ${y}H${x}Z`, on: row.some((r) => Math.abs(r - x) < 1) });
    }
    return slots;
  });
}

export function FlameCells({ cells }: { cells: string[] }) {
  const rows = useMemo(() => slotsFrom(cells), [cells]);
  const [lit, setLit] = useState(() => rows.map((r) => r.map((s) => s.on)));
  const ref = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current?.ownerSVGElement;
    if (!el) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const step = () =>
      setLit((was) =>
        was.map((row) => {
          const next = row.map((_, i) => (i === row.length - 1 ? Math.random() < FEED : row[i + 1] && Math.random() < KEEP));
          return next.map((on) => (Math.random() < FLICKER ? !on : on));
        }),
      );
    const io = new IntersectionObserver(([en]) => {
      clearInterval(timer);
      if (en.isIntersecting) timer = setInterval(step, 1000 / FPS);
    });
    io.observe(el);
    return () => {
      clearInterval(timer);
      io.disconnect();
    };
  }, []);

  const d = rows.flatMap((row, r) => row.filter((_, i) => lit[r][i]).map((s) => s.d)).join("");
  return <path ref={ref} d={d} stroke="currentColor" />;
}

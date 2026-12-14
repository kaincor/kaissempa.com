"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Mark } from "@/components/specter/shell/Mark";

/**
 * An open laptop with Specter running on its screen: a dark lid with a slim
 * bezel and a notch, a silver base with its thumb scoop, and on the screen a
 * soft wallpaper, a menu bar, and one window holding the app.
 *
 * The screen is laid out at a fixed size (W by H) and scaled to fit, so the
 * app inside keeps its real proportions at any width, like a screenshot that
 * happens to be live. The laptop itself is drawn in container units.
 */
const W = 1280;
const H = 831;
/** The app's window on the screen. */
const WIN = { x: 80, y: 54, w: 1120, h: 744, bar: 34 };

export default function MacBook({ title = "Specter", children }: { title?: string; children: ReactNode }) {
  const screen = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / W);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="sp-laptop" style={{ containerType: "inline-size", width: "100%" }}>
      {/* The lid: black glass in an aluminium edge. */}
      <div
        style={{
          width: "86cqw",
          margin: "0 auto",
          padding: "1.1cqw 1.1cqw 1.5cqw",
          background: "#070707",
          borderRadius: "2.6cqw 2.6cqw 0.9cqw 0.9cqw",
          boxShadow: "0 0 0 0.22cqw #5d5f63, 0 0 0 0.32cqw #2a2b2d, inset 0 0 0 0.12cqw #1d1d1f",
        }}
      >
        <div
          ref={screen}
          style={{ position: "relative", width: "100%", aspectRatio: `${W} / ${H}`, overflow: "hidden", borderRadius: "1.5cqw 1.5cqw 0.3cqw 0.3cqw", background: "#0b0c12" }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: W,
              height: H,
              transformOrigin: "0 0",
              transform: `scale(${scale})`,
              visibility: scale ? "visible" : "hidden",
              // The wallpaper: Specter's violet, glowing up out of the dark.
              background:
                "radial-gradient(55% 65% at 22% 18%, rgba(124,134,255,0.34), transparent 70%), radial-gradient(50% 60% at 88% 92%, rgba(232,121,249,0.16), transparent 70%), radial-gradient(40% 50% at 70% 10%, rgba(56,189,248,0.10), transparent 70%), #0b0c12",
            }}
          >
            {/* The menu bar. */}
            <div
              style={{
                position: "absolute",
                inset: "0 0 auto",
                height: 30,
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "0 18px",
                background: "rgba(10,10,14,0.45)",
                backdropFilter: "blur(20px)",
                color: "#f5f5f5",
                fontSize: 13,
              }}
            >
              <Mark size={13} blinkDelay={-3.1} />
              <span style={{ fontWeight: 600 }}>{title}</span>
            </div>

            {/* The notch, with its camera. */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 0,
                width: 190,
                height: 32,
                transform: "translateX(-50%)",
                background: "#070707",
                borderRadius: "0 0 12px 12px",
                display: "grid",
                placeItems: "center",
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #2b3550, #0b0d14 70%)" }} />
            </div>

            {/* The app's window. */}
            <div
              style={{
                position: "absolute",
                left: WIN.x,
                top: WIN.y,
                width: WIN.w,
                height: WIN.h,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                borderRadius: 12,
                background: "#121212",
                boxShadow: "0 0 0 1px rgba(255,255,255,0.12), 0 30px 80px rgba(0,0,0,0.55), 0 8px 24px rgba(0,0,0,0.35)",
              }}
            >
              <div style={{ position: "relative", height: WIN.bar, flex: "none", display: "flex", alignItems: "center", gap: 8, padding: "0 14px", background: "#1b1b1b", borderBottom: "1px solid #262626" }}>
                {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
                  <span key={c} style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />
                ))}
                <span style={{ position: "absolute", left: 0, right: 0, textAlign: "center", fontSize: 13, color: "#8f8f8f", pointerEvents: "none" }}>{title}</span>
              </div>
              <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>{children}</div>
            </div>
          </div>
        </div>
      </div>

      {/* The hinge, and the base with its thumb scoop. */}
      <div style={{ width: "84cqw", height: "0.55cqw", margin: "0 auto", background: "linear-gradient(#1c1c1e, #3a3b3e)", borderRadius: "0 0 0.3cqw 0.3cqw" }} />
      <div
        style={{
          position: "relative",
          width: "100cqw",
          height: "2.3cqw",
          marginTop: "-0.2cqw",
          background: "linear-gradient(#f0f1f3 0%, #d4d5d8 22%, #b4b6ba 60%, #85878c 100%)",
          borderRadius: "0.4cqw 0.4cqw 3cqw 3cqw / 0.4cqw 0.4cqw 1.9cqw 1.9cqw",
          boxShadow: "0 1.4cqw 3cqw rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            width: "15cqw",
            height: "0.85cqw",
            transform: "translateX(-50%)",
            background: "linear-gradient(#8e9095, #c3c4c8)",
            borderRadius: "0 0 1.2cqw 1.2cqw",
          }}
        />
      </div>
    </div>
  );
}

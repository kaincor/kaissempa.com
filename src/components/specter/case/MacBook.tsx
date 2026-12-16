"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Mark } from "@/components/specter/shell/Mark";

/**
 * An open laptop with Specter running on its screen. The body follows Kai's
 * own drawing (Specter/Assets/References/MacBook contents.svg): a black lid in
 * a grey aluminium edge, a chin under the screen, a notch with its camera, a
 * silver base with a thumb scoop, soft shine at both ends, and two feet.
 *
 * The drawing is one SVG in its own 1216 by 735 space. The screen is an HTML
 * layer laid over the drawing's screen rectangle, laid out at a fixed W by H
 * and scaled to fit, so the app inside keeps its real proportions at any
 * width, like a screenshot that happens to be live. The notch sits on top.
 */
const VW = 1216;
const VH = 735;
/** The screen's rectangle inside the drawing. */
const SCR = { x: 124.5, y: 18, w: 967, h: 628, r: 14 };
const W = 1280;
const H = Math.round((W * SCR.h) / SCR.w);
/** The app's window on the screen. */
const WIN = { x: 80, y: 54, w: 1120, h: 744, bar: 34 };

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export default function MacBook({
  title = "Specter",
  bare = false,
  children,
}: {
  title?: string;
  /** Children fill the whole screen, with no menu bar or window: a game running full screen. */
  bare?: boolean;
  children: ReactNode;
}) {
  const screen = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const id = useId().replace(/:/g, "");
  const u = (name: string) => `${name}-${id}`;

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
    <div className="sp-laptop" style={{ position: "relative", width: "100%", aspectRatio: `${VW} / ${VH}` }}>
      {/* The body. */}
      <svg viewBox={`0 0 ${VW} ${VH}`} fill="none" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        <defs>
          <linearGradient id={u("base")} x1="608" y1="685" x2="608" y2="728" gradientUnits="userSpaceOnUse">
            <stop stopColor="#AEAFB4" />
            <stop offset="0.19" stopColor="#AFB0B5" />
            <stop offset="0.38" stopColor="#AFB0B5" />
            <stop offset="0.6" stopColor="#7D7E82" />
            <stop offset="0.71" stopColor="#696A6F" />
            <stop offset="0.85" stopColor="#838489" />
            <stop offset="0.93" stopColor="#ABACB0" />
          </linearGradient>
          <linearGradient id={u("foot")} x1="0" y1="0" x2="79.5" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8C8D91" />
            <stop offset="0.17" stopColor="#525358" />
            <stop offset="0.32" stopColor="#78797D" />
            <stop offset="0.47" stopColor="#A0A0A2" />
            <stop offset="0.69" stopColor="#9A9A9C" />
            <stop offset="0.83" stopColor="#4F5055" />
            <stop offset="0.94" stopColor="#9E9EA0" />
            <stop offset="1" stopColor="#848589" />
          </linearGradient>
          <linearGradient id={u("sole")} x1="3" y1="0" x2="76.4" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#575757" />
            <stop offset="0.08" stopColor="#2D2D2D" />
            <stop offset="0.49" stopColor="#4E4E4E" />
            <stop offset="0.82" stopColor="#2A2A2A" />
            <stop offset="1" stopColor="#5C5C5C" />
          </linearGradient>
          <linearGradient id={u("scoop")} x1="502.5" y1="693" x2="713.5" y2="693" gradientUnits="userSpaceOnUse">
            <stop stopColor="#25262B" />
            <stop offset="0.016" stopColor="#606166" />
            <stop offset="0.036" stopColor="#9FA0A4" />
            <stop offset="0.05" stopColor="#C8C8CE" />
            <stop offset="0.48" stopColor="#D7D8DD" />
            <stop offset="0.94" stopColor="#CBCBD3" />
            <stop offset="0.97" stopColor="#A7A8AC" />
            <stop offset="0.98" stopColor="#595A5E" />
            <stop offset="1" stopColor="#27282C" />
          </linearGradient>
          <linearGradient id={u("endR")} x1="1202.5" y1="702" x2="1121.5" y2="702" gradientUnits="userSpaceOnUse">
            <stop stopColor="#65666B" stopOpacity="0" />
            <stop offset="0.26" stopColor="#65666B" />
            <stop offset="1" stopColor="#65666B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={u("endL")} x1="0.5" y1="702" x2="84.5" y2="702" gradientUnits="userSpaceOnUse">
            <stop stopColor="#65666B" stopOpacity="0" />
            <stop offset="0.26" stopColor="#65666B" />
            <stop offset="1" stopColor="#65666B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={u("chin")} x1="607.5" y1="657" x2="607.5" y2="680" gradientUnits="userSpaceOnUse">
            <stop stopColor="#222222" />
            <stop offset="0.09" stopColor="#242424" />
            <stop offset="0.83" stopColor="#242424" />
            <stop offset="1" stopColor="#201F24" />
          </linearGradient>
          <filter id={u("blurR")} x="1184.5" y="677" width="29" height="44" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <filter id={u("blurL")} x="-0.5" y="675" width="31" height="48" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <clipPath id={u("deck")}>
            <rect y="685" width={VW} height="49.5" />
          </clipPath>
          <mask id={u("scoopEdge")} fill="white">
            <path d="M502 685H713.5C713.5 694.113 706.113 701.5 697 701.5H518.5C509.387 701.5 502 694.113 502 685Z" />
          </mask>
        </defs>

        {/* A soft shadow under the whole machine. */}
        <ellipse cx="608" cy="733" rx="600" ry="10" fill="black" opacity="0.45" style={{ filter: "blur(10px)" }} />

        {/* The base: the deck, its feet, the thumb scoop, the shine at each end. */}
        <g clipPath={`url(#${u("deck")})`}>
          <path
            d="M1216 689.6V685H0V689.6C0 703.041 0 709.762 2.61584 714.896C4.91681 719.412 8.58832 723.083 13.1042 725.384C18.2381 728 24.9587 728 38.4 728H1177.6C1191.04 728 1197.76 728 1202.9 725.384C1207.41 723.083 1211.08 719.412 1213.38 714.896C1216 709.762 1216 703.041 1216 689.6Z"
            fill={`url(#${u("base")})`}
          />
          {[1069.5, 66].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M76.5 731C78.1 730.6 79.17 728.83 79.5 728H0C0.33 728.83 1.4 730.6 3 731C3.17 732.17 3.9 734.5 5.5 734.5H74C75.6 734.5 76.33 732.17 76.5 731Z" fill={`url(#${u("foot")})`} />
              <path d="M76.43 731.41V731.25H3.04C3.27 732.47 4.01 734.5 5.5 734.5H74C75.43 734.5 76.17 732.64 76.43 731.41Z" fill={`url(#${u("sole")})`} />
              <path d="M76.43 731.25V731.41C76.35 731.75 76.24 732.15 76.09 732.55H3.41C3.23 732.09 3.11 731.63 3.04 731.25H76.43Z" fill="#383838" />
            </g>
          ))}
          <path d="M502 685H713.5C713.5 694.113 706.113 701.5 697 701.5H518.5C509.387 701.5 502 694.113 502 685Z" fill={`url(#${u("scoop")})`} />
          <path
            d="M713.5 685H502C502 694.113 509.387 701.5 518.5 701.5H697C706.113 701.5 713.5 694.113 713.5 685Z"
            strokeWidth="2"
            stroke="white"
            strokeOpacity="0.1"
            mask={`url(#${u("scoopEdge")})`}
          />
          <rect x="1121.5" y="685" width="81" height="33" fill={`url(#${u("endR")})`} />
          <rect x="0.5" y="685" width="84" height="33" fill={`url(#${u("endL")})`} />
          <path d="M1192.5 685H1205.5V705.112C1205.5 709.469 1201.97 713 1197.61 713C1194.79 713 1192.5 710.711 1192.5 707.888V685Z" fill="#D2D2DA" filter={`url(#${u("blurR")})`} />
          <path d="M20.5 685H9.5V706.326C9.5 710.012 12.4881 713 16.1742 713C18.5633 713 20.5 711.063 20.5 708.674V685Z" fill="#D2D2DA" filter={`url(#${u("blurL")})`} />
        </g>

        {/* The lid: black glass, a dark inner rim, the grey aluminium edge, the chin. */}
        <path d="M608.5 2H1078.5C1093.96 2 1106.5 14.536 1106.5 30V683H110V30C110 14.536 122.536 2 138 2H608.5Z" fill="black" />
        <path
          d="M1078.5 4H138C123.641 4 112 15.6406 112 30V681H1104.5V30C1104.5 15.6406 1092.86 4 1078.5 4ZM1078.5 2H138C122.536 2 110 14.536 110 30V683H1106.5V30C1106.5 14.536 1093.96 2 1078.5 2Z"
          fillRule="evenodd"
          fill="#201F24"
        />
        <path
          d="M1108.5 685H108V30C108 13.4315 121.431 0 138 0H1078.5C1095.07 0 1108.5 13.4315 1108.5 30V685ZM1078.5 2H138C122.536 2 110 14.536 110 30V683H1106.5V30C1106.5 14.536 1093.96 2 1078.5 2Z"
          fillRule="evenodd"
          fill="#7D7D7F"
        />
        <path d="M112.846 657H1103.5V676C1103.5 678.209 1101.71 680 1099.5 680H116.846C114.637 680 112.846 678.209 112.846 676V657Z" fill={`url(#${u("chin")})`} />
      </svg>

      {/* The screen. */}
      <div
        ref={screen}
        style={{
          position: "absolute",
          left: pct(SCR.x, VW),
          top: pct(SCR.y, VH),
          width: pct(SCR.w, VW),
          height: pct(SCR.h, VH),
          overflow: "hidden",
          borderRadius: `${(SCR.r / SCR.w) * 100}% ${(SCR.r / SCR.w) * 100}% 0 0 / ${(SCR.r / SCR.h) * 100}% ${(SCR.r / SCR.h) * 100}% 0 0`,
          background: "#0b0c12",
        }}
      >
        {bare ? children : (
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
          <MenuBar title={title} />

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
        )}
      </div>

      {/* The notch and its camera, over the screen. */}
      <svg viewBox={`0 0 ${VW} ${VH}`} aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        <path d="M667 20.5C667 18 670 18 671.5 18H544.5C546 18 549 18 549 20.5V30C549 34.4183 552.582 38 557 38H659C663.418 38 667 34.4183 667 30V20.5Z" fill="black" />
        <circle cx="608" cy="24.09" r="3.78" fill="#0F0F0F" strokeWidth="0.26" stroke="#151515" />
        <circle cx="607.61" cy="25" r="0.91" fill="#16181E" />
        <circle cx="607.61" cy="23.7" r="0.91" fill="#0A0B0D" />
        <circle opacity="0.6" cx="608" cy="24.09" r="1.3" fill="#1F2531" />
      </svg>
    </div>
  );
}

/** The menu bar: Specter's mark and name on the left, status on the right. */
function MenuBar({ title }: { title: string }) {
  const ink = "#f5f5f5";
  return (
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
        color: ink,
        fontSize: 13,
      }}
    >
      <Mark size={13} blinkDelay={-3.1} />
      <span style={{ fontWeight: 600 }}>{title}</span>
      {["File", "Edit", "View", "Window", "Help"].map((m) => (
        <span key={m} style={{ marginLeft: 10, opacity: 0.85 }}>
          {m}
        </span>
      ))}

      <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16, opacity: 0.9 }}>
        {/* Microphone: Specter is listening. */}
        <svg width="10" height="15" viewBox="0 0 10 15" fill="none" stroke={ink} strokeWidth="1.4" strokeLinecap="round">
          <rect x="2.5" y="0.7" width="5" height="8.6" rx="2.5" fill={ink} stroke="none" />
          <path d="M1 7.2a4 4 0 0 0 8 0M5 11.4v2.6" />
        </svg>
        {/* Wi-Fi. */}
        <svg width="17" height="13" viewBox="0 0 17 13" fill="none" stroke={ink} strokeWidth="1.6" strokeLinecap="round">
          <path d="M1.2 4.6a10.5 10.5 0 0 1 14.6 0M3.8 7.3a6.7 6.7 0 0 1 9.4 0M6.4 9.9a3 3 0 0 1 4.2 0" />
        </svg>
        {/* Battery. */}
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
          <rect x="0.6" y="0.6" width="21" height="10.8" rx="3" stroke={ink} strokeOpacity="0.5" strokeWidth="1.2" />
          <rect x="2.3" y="2.3" width="15" height="7.4" rx="1.6" fill={ink} />
          <path d="M23.2 4.2v3.6" stroke={ink} strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>10:24 AM</span>
      </span>
    </div>
  );
}

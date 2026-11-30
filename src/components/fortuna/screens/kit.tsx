"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import FortunaWordmark from "../FortunaWordmark";
import { FOREST, GREEN, ORANGE } from "../reel/cards";

/**
 * The app's screens, as markup, for the case study's mockups.
 *
 * Every screen is drawn at the app's own 375 x 812 and placed in its units,
 * transcribed from the New Colors page of the Fortuna file: the cream, the
 * dark green buttons, the field boxes, the fit badges. Built rather than
 * exported so the type stays sharp at any size, and so no stock photo or
 * sample person from the file comes along with it. Names and places are the
 * case study's own stand-ins: Sarah, Jonathan, his grocery in Miami.
 */

export const W = 375;
export const H = 812;

export const C = {
  cream: "#f7f5f0",
  creamDeep: "#f2f0eb",
  card: "#fffdf9",
  line: "#ddd8cc",
  ink: "#111",
  grey: "#616161",
  soft: "#8a8a8a",
  green: GREEN,
  greenDark: "#298800",
  greenLight: "#ade495",
  greenTint: "#dfeadb",
  forest: FOREST,
  sage: "#6f8b81",
  orange: ORANGE,
  orangeTint: "#fde3cc",
  red: "#f34545",
};

export const abs = (s: CSSProperties): CSSProperties => ({ position: "absolute", ...s });
export const t = (size: number, weight = 400, color: string = C.ink): CSSProperties => ({
  fontFamily: "var(--f-body)",
  fontSize: size,
  fontWeight: weight,
  color,
  letterSpacing: "-0.01em",
  lineHeight: 1.3,
});

/** A screen at the app's size. Its children are placed in the app's units. */
export function Screen({ children, bg = C.cream, wire = false }: { children?: ReactNode; bg?: string; wire?: boolean }) {
  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: H,
        overflow: "hidden",
        background: wire ? "#fafafa" : bg,
        // The wireframes were greyscale: the same layout, drained.
        filter: wire ? "grayscale(1)" : undefined,
      }}
    >
      <StatusBar />
      {children}
    </div>
  );
}

/**
 * A screen scaled to the width it's given, with the rounded corners of a
 * phone's display. The scaling is one transform on the whole screen, so the
 * text inside it stays text.
 */
export function Fit({ children, radius = 30, shadow = true }: { children: ReactNode; radius?: number; shadow?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setK(el.clientWidth / W);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div
      ref={box}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: `${W} / ${H}`,
        borderRadius: `${(radius / W) * 100}% / ${(radius / H) * 100}%`,
        overflow: "hidden",
        boxShadow: shadow ? "0 1px 2px rgba(40,40,30,0.08), 0 18px 40px rgba(40,40,30,0.14)" : undefined,
        background: C.cream,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${k})`, transformOrigin: "0 0", visibility: k ? "visible" : "hidden" }}>{children}</div>
    </div>
  );
}

/**
 * The status bar, from the Fortuna file's "Status Bar / iPhone 13 Mini": the
 * time drawn as its own outlines rather than set in a font, so the 9, the
 * colon and the 4 and 1 sit as they do on a phone, and the signal, wifi and
 * battery at the widths the file gives them. In the file's units, scaled to
 * 80% and centred either side of the notch.
 */
const SB_TIME =
  "M49.8156 24.2258C52.7486 24.2258 55.3006 26.3112 55.3006 31.2629V31.282C55.3006 35.9099 53.2152 38.6524 49.7585 38.6524C47.235 38.6524 45.3496 37.1573 44.9115 35.0529L44.8925 34.9481H47.3112L47.3398 35.0434C47.7016 36.0051 48.5491 36.6336 49.7585 36.6336C51.9391 36.6336 52.8628 34.5006 52.9676 31.8724C52.9676 31.7676 52.9771 31.6629 52.9771 31.5581H52.7866C52.282 32.6437 51.0821 33.6055 49.1967 33.6055C46.5589 33.6055 44.7116 31.6819 44.7116 29.0728V29.0537C44.7116 26.2636 46.8351 24.2258 49.8156 24.2258ZM49.8061 31.72C51.3583 31.72 52.5486 30.5964 52.5486 29.0442V29.0251C52.5486 27.4539 51.3583 26.2255 49.8347 26.2255C48.3206 26.2255 47.1112 27.4349 47.1112 28.968V28.9871C47.1112 30.5773 48.2444 31.72 49.8061 31.72ZM59.0502 29.406C58.1837 29.406 57.5361 28.7395 57.5361 27.9015C57.5361 27.054 58.1837 26.3969 59.0502 26.3969C59.9263 26.3969 60.5643 27.054 60.5643 27.9015C60.5643 28.7395 59.9263 29.406 59.0502 29.406ZM59.0502 36.4717C58.1837 36.4717 57.5361 35.8147 57.5361 34.9672C57.5361 34.1197 58.1837 33.4626 59.0502 33.4626C59.9263 33.4626 60.5643 34.1197 60.5643 34.9672C60.5643 35.8147 59.9263 36.4717 59.0502 36.4717ZM69.4656 38.3096V35.6718H62.7427V33.6626C64.5234 30.5678 66.4755 27.4063 68.3419 24.5686H71.8176V33.6435H73.665V35.6718H71.8176V38.3096H69.4656ZM65.0281 33.7007H69.5037V26.5302H69.3608C67.9515 28.6823 66.3612 31.2248 65.0281 33.5578V33.7007ZM78.8049 38.3096V26.9873H78.643L75.2244 29.406V27.0921L78.8144 24.5686H81.2617V38.3096H78.8049Z";
const SB_SIGNAL =
  "M336.811 28.9402C337.55 28.9403 338.148 29.5177 338.148 30.2302V38.4041C338.148 39.1168 337.55 39.695 336.811 39.6951H335.472C334.733 39.6949 334.134 39.1167 334.134 38.4041V30.2302C334.134 29.5177 334.733 28.9403 335.472 28.9402H336.811ZM343.108 25.9285C343.848 25.9285 344.447 26.5067 344.447 27.2195V38.4041C344.447 39.1168 343.848 39.6951 343.108 39.6951H341.771C341.031 39.6951 340.432 39.1168 340.432 38.4041V27.2195C340.432 26.5067 341.031 25.9285 341.771 25.9285H343.108ZM324.214 34.532C324.953 34.532 325.552 35.1102 325.552 35.823V38.4041C325.552 39.1167 324.953 39.6941 324.214 39.6941H322.875C322.136 39.6938 321.537 39.1166 321.537 38.4041V35.823C321.537 35.1104 322.136 34.5322 322.875 34.532H324.214ZM330.512 31.9509C331.251 31.9509 331.851 32.5292 331.851 33.2419V38.4041C331.851 39.1168 331.251 39.6941 330.512 39.6941H329.174C328.435 39.6941 327.835 39.1168 327.835 38.4041V33.2419C327.835 32.5292 328.435 31.9509 329.174 31.9509H330.512Z";
const SB_WIFI =
  "M358.759 36.6272C360.388 35.2164 362.773 35.2164 364.401 36.6272C364.483 36.7031 364.531 36.81 364.533 36.9231C364.535 37.0362 364.492 37.1456 364.413 37.2249L361.863 39.8606C361.789 39.938 361.686 39.9817 361.58 39.9817C361.474 39.9817 361.372 39.938 361.297 39.8606L358.746 37.2249C358.667 37.1456 358.624 37.0362 358.626 36.9231C358.628 36.81 358.677 36.703 358.759 36.6272ZM355.354 33.1106C358.864 29.7676 364.299 29.7676 367.809 33.1106C367.888 33.189 367.932 33.2968 367.934 33.4094C367.935 33.522 367.892 33.6303 367.814 33.7102L366.34 35.2366C366.188 35.3923 365.942 35.395 365.786 35.2434C364.634 34.1749 363.135 33.5832 361.58 33.5833C360.027 33.5839 358.529 34.1756 357.377 35.2434C357.221 35.395 356.975 35.3922 356.823 35.2366L355.35 33.7102C355.272 33.6303 355.229 33.5222 355.229 33.4094C355.231 33.2967 355.275 33.189 355.354 33.1106ZM351.951 29.6038C357.334 24.3213 365.825 24.3215 371.207 29.6038C371.285 29.6822 371.329 29.7897 371.33 29.9016C371.331 30.0134 371.288 30.1211 371.211 30.2004L369.734 31.7258C369.582 31.8822 369.336 31.8838 369.182 31.7297C367.131 29.7332 364.41 28.6206 361.58 28.6204C358.75 28.6204 356.028 29.7332 353.978 31.7297C353.823 31.8841 353.576 31.8826 353.424 31.7258L351.947 30.2004C351.87 30.121 351.827 30.0125 351.828 29.9006C351.829 29.7889 351.873 29.6821 351.951 29.6038Z";
const SB_CAP = "M407.568 30.5173V35.1061C408.493 34.7174 409.094 33.8133 409.094 32.8117C409.094 31.8101 408.493 30.906 407.568 30.5173";
const SB_CHARGE =
  "M380.01 31.3204C380.01 30.0354 380.01 29.3929 380.26 28.9022C380.48 28.4704 380.831 28.1195 381.263 27.8995C381.753 27.6494 382.396 27.6494 383.681 27.6494H400.43C401.715 27.6494 402.357 27.6494 402.848 27.8995C403.28 28.1195 403.631 28.4704 403.85 28.9022C404.101 29.3929 404.101 30.0354 404.101 31.3204V34.3031C404.101 35.588 404.101 36.2305 403.85 36.7213C403.631 37.153 403.28 37.504 402.848 37.724C402.357 37.974 401.715 37.974 400.43 37.974H383.681C382.396 37.974 381.753 37.974 381.263 37.724C380.831 37.504 380.48 37.153 380.26 36.7213C380.01 36.2305 380.01 35.588 380.01 34.3031V31.3204Z";
/** Where each half's middle is in the file, and where it goes on the screen. */
const SB_SCALE = 0.8;
const SB_ROW = 21;

export function StatusBar({ light = false }: { light?: boolean }) {
  const c = light ? "#fff" : C.ink;
  const place = (fromX: number, fromY: number, toX: number) =>
    `translate(${toX} ${SB_ROW}) scale(${SB_SCALE}) translate(${-fromX} ${-fromY})`;
  return (
    <svg style={abs({ left: 0, top: 0, zIndex: 5, pointerEvents: "none" })} width={W} height="44" viewBox={`0 0 ${W} 44`} aria-hidden="true">
      <path d={SB_TIME} fill={c} transform={place(62.99, 31.44, 44)} />
      <g transform={place(365.32, 32.81, 331.5)} fill={c}>
        <path d={SB_SIGNAL} />
        <path d={SB_WIFI} />
        <rect x="378.31" y="25.93" width="27.53" height="13.77" rx="4.1" fill="none" stroke={c} strokeOpacity="0.4" strokeWidth="1.15" />
        <path d={SB_CAP} fillOpacity="0.5" />
        <path d={SB_CHARGE} />
      </g>
    </svg>
  );
}

/* ---------- Pieces ---------- */

export function Title({ children, top = 92, size = 24, center = false }: { children: ReactNode; top?: number; size?: number; center?: boolean }) {
  return <div style={abs({ left: 24, right: 24, top, textAlign: center ? "center" : "left", ...t(size, 600), lineHeight: 1.2 })}>{children}</div>;
}

export function Sub({ children, top, center = false, color = C.grey }: { children: ReactNode; top: number; center?: boolean; color?: string }) {
  return <div style={abs({ left: 24, right: 24, top, textAlign: center ? "center" : "left", ...t(14, 400, color), lineHeight: 1.45 })}>{children}</div>;
}

export function StepTag({ children, top = 150 }: { children: ReactNode; top?: number }) {
  return <div style={abs({ left: 24, top, ...t(11, 700, C.greenDark), letterSpacing: "0.08em" })}>{children}</div>;
}

export function Label({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ ...t(13, 600, "#3b3b3b"), marginBottom: 7, ...style }}>{children}</div>;
}

export function Input({ value, placeholder, focus = false, height = 46, prefix, right }: { value?: string; placeholder?: string; focus?: boolean; height?: number; prefix?: string; right?: ReactNode }) {
  return (
    <div
      style={{
        height,
        borderRadius: 6,
        background: "#fff",
        border: `1.5px solid ${focus ? C.green : C.line}`,
        boxSizing: "border-box",
        padding: "0 14px",
        display: "flex",
        alignItems: height > 60 ? "flex-start" : "center",
        paddingTop: height > 60 ? 12 : 0,
        gap: 6,
        ...t(14, 400, value ? C.ink : "#a3a3a3"),
      }}
    >
      {prefix && <span style={{ color: C.ink }}>{prefix}</span>}
      <span style={{ flex: 1 }}>{value ?? placeholder}</span>
      {right}
    </div>
  );
}

export function Field({ label, children, gap = 18 }: { label: string; children: ReactNode; gap?: number }) {
  return (
    <div style={{ marginBottom: gap }}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

/** A column of content under the title, laid out in flow. */
export function Body({ top, children, gap }: { top: number; children: ReactNode; gap?: number }) {
  return <div style={abs({ left: 24, right: 24, top, display: "flex", flexDirection: "column", gap })}>{children}</div>;
}

export function Button({ children, top, left = 24, width = W - 48, kind = "green", height = 50 }: { children: ReactNode; top: number; left?: number; width?: number; kind?: "green" | "outline" | "light"; height?: number }) {
  const look: Record<string, CSSProperties> = {
    green: { background: C.greenDark, ...t(16, 600, "#fff") },
    outline: { border: `1.5px solid ${C.forest}`, ...t(15, 500) },
    light: { background: "#fff", border: `1.5px solid ${C.line}`, ...t(15, 500) },
  };
  return <div style={abs({ left, top, width, height, borderRadius: 6, boxSizing: "border-box", display: "grid", placeItems: "center", ...look[kind] })}>{children}</div>;
}

export function Chevron({ dir = "down", color = C.ink }: { dir?: "down" | "right"; color?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style={{ transform: dir === "right" ? "rotate(-90deg)" : undefined }}>
      <path d="M3 5l4 4 4-4" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Back({ top = 54, color = C.ink }: { top?: number; color?: string }) {
  return (
    <svg style={{ position: "absolute", left: 22, top }} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Close({ top = 54, color = C.ink }: { top?: number; color?: string }) {
  return (
    <svg style={{ position: "absolute", right: 22, top }} width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Chip({ children, on = true, small = false }: { children: ReactNode; on?: boolean; small?: boolean }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: small ? "4px 9px" : "7px 12px",
        borderRadius: 5,
        background: on ? C.green : "#fff",
        border: on ? "none" : `1.5px solid ${C.line}`,
        ...t(small ? 11.5 : 12.5, 600, on ? "#fff" : C.ink),
      }}
    >
      {children}
    </span>
  );
}

export type FitLevel = "best" | "good" | "questionable";
/** The fit badge Fortuna put on every applicant. */
export function FitBadge({ fit }: { fit: FitLevel }) {
  const look = {
    best: { bg: C.greenDark, fg: "#fff", label: "Best Fit!", mark: "»" },
    good: { bg: C.greenLight, fg: "#1f5e0a", label: "Good Fit", mark: "›" },
    questionable: { bg: C.orangeTint, fg: "#b35400", label: "Questionable", mark: "?" },
  }[fit];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 9px", borderRadius: 4, background: look.bg, ...t(11.5, 700, look.fg) }}>
      <span style={{ fontWeight: 800, transform: fit === "questionable" ? undefined : "rotate(-90deg)", display: "inline-block" }}>{look.mark}</span>
      {look.label}
    </span>
  );
}

/** Initials in a circle, in place of the file's stock portraits. */
export function Avatar({ name, size = 48, tone = C.sage }: { name: string; size?: number; tone?: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: tone, display: "grid", placeItems: "center", flex: "none", ...t(size * 0.36, 600, "#fff") }}>
      {initials}
    </div>
  );
}

/** The employer side's tab bar. */
export function EmployerTabs({ on }: { on: "jobs" | "candidates" | "profile" }) {
  const tabs = [
    { k: "jobs", label: "Jobs", icon: <path d="M3 8h18v12H3zM8 8V5h8v3" /> },
    { k: "candidates", label: "Candidates", icon: <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-4 3-6 7-6s7 2 7 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14c2.5.6 4 2.6 4 6" /> },
    { k: "profile", label: "Profile", icon: <path d="M3 10l2-6h14l2 6M4 10v10h16V10M3 10h18M9 20v-6h6v6" /> },
  ] as const;
  return (
    <div style={abs({ left: 0, right: 0, bottom: 0, height: 84, background: "#fff", borderTop: `1px solid ${C.line}`, display: "flex" })}>
      {tabs.map((tab) => {
        const active = tab.k === on;
        const c = active ? C.greenDark : C.sage;
        return (
          <div key={tab.k} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 12, gap: 4, borderTop: active ? `3px solid ${C.greenDark}` : "3px solid transparent", marginTop: -1 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {tab.icon}
            </svg>
            <span style={t(11.5, 500, c)}>{tab.label}</span>
          </div>
        );
      })}
    </div>
  );
}

/** A modal over a dimmed screen, the 300-wide card the app used. */
export function Modal({ top = 210, height = 390, children }: { top?: number; height?: number; children: ReactNode }) {
  return (
    <>
      <div style={abs({ inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 6 })} />
      <div style={abs({ left: 37.5, top, width: 300, height, borderRadius: 12, background: "#fff", boxShadow: "0 18px 40px rgba(0,0,0,0.18)", zIndex: 7, textAlign: "center" })}>{children}</div>
    </>
  );
}

/** A bottom sheet, as the waitlist and the scheduling slide up. */
export function Sheet({ top, children }: { top: number; children: ReactNode }) {
  return (
    <>
      <div style={abs({ inset: 0, background: "rgba(0,0,0,0.32)", zIndex: 6 })} />
      <div style={abs({ left: 0, right: 0, top, bottom: 0, borderRadius: "18px 18px 0 0", background: C.cream, zIndex: 7, boxShadow: "0 -8px 30px rgba(0,0,0,0.12)" })}>
        <div style={abs({ left: W / 2 - 20, top: 9, width: 40, height: 5, borderRadius: 3, background: "#cfc9bc" })} />
        {children}
      </div>
    </>
  );
}

export function Wordmark({ size = 30, color }: { size?: number; color?: string }) {
  return (
    <span style={{ display: "inline-flex", fontSize: size, lineHeight: 0 }}>
      <FortunaWordmark title="fortuna" color={color} />
    </span>
  );
}

/** A slider, at `at` along its track (0 to 1). */
export function Slider({ at }: { at: number }) {
  return (
    <div style={{ position: "relative", height: 24 }}>
      <div style={abs({ left: 0, right: 0, top: 10, height: 4, borderRadius: 2, background: "#d6d1c4" })} />
      <div style={abs({ left: 0, width: `${at * 100}%`, top: 10, height: 4, borderRadius: 2, background: C.greenDark })} />
      <div style={abs({ left: `calc(${at * 100}% - 12px)`, top: 0, width: 24, height: 24, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 5px rgba(0,0,0,0.25)" })} />
    </div>
  );
}

export function Radio({ label, on = false }: { label: string; on?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, ...t(14, 400) }}>
      <span style={{ width: 20, height: 20, borderRadius: "50%", border: `2px solid ${on ? C.greenDark : "#b9b3a6"}`, boxSizing: "border-box", display: "grid", placeItems: "center" }}>
        {on && <span style={{ width: 10, height: 10, borderRadius: "50%", background: C.greenDark }} />}
      </span>
      {label}
    </div>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ background: C.card, borderRadius: 10, boxShadow: "0 4px 14px rgba(40,40,30,0.08)", padding: 16, ...style }}>{children}</div>;
}

/* ---------- Spot illustrations, in the app's flat style ---------- */

export function Spot({ kind, size = 150 }: { kind: "newspaper" | "envelope" | "folder" | "clipboard" | "profile" | "cards" | "camera" | "map"; size?: number }) {
  const sage = "#a9c2b6";
  const deep = C.sage;
  const art: Record<string, ReactNode> = {
    newspaper: (
      <>
        <path d="M22 44l92-16 14 74-92 16z" fill={sage} />
        <path d="M22 44l92-16 4 20-92 16z" fill={deep} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M34 ${74 + i * 13}l66 -11.5`} stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        ))}
        <circle cx="112" cy="108" r="20" fill={C.green} />
        <path d="M103 108l6 6 12-12" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    envelope: (
      <>
        <rect x="18" y="40" width="114" height="76" rx="8" fill={sage} />
        <path d="M20 44l55 40 55-40" fill="none" stroke={deep} strokeWidth="4" strokeLinejoin="round" />
        <path d="M20 112l40-32M130 112l-40-32" stroke={deep} strokeWidth="3" opacity="0.6" />
      </>
    ),
    folder: (
      <>
        <path d="M22 42h40l10 10h56v62H22z" fill={deep} />
        <rect x="22" y="58" width="106" height="58" rx="5" fill={sage} />
        <circle cx="75" cy="87" r="17" fill={C.green} />
        <path d="M67 87l6 6 10-11" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    clipboard: (
      <>
        <rect x="38" y="26" width="74" height="98" rx="8" fill={C.forest} />
        <rect x="46" y="38" width="58" height="80" rx="4" fill="#fff" />
        <rect x="58" y="20" width="34" height="14" rx="4" fill={sage} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="54" y={52 + i * 14} width={i === 3 ? 26 : 42} height="5" rx="2.5" fill="#cfd8d3" />
        ))}
      </>
    ),
    profile: (
      <>
        <rect x="36" y="22" width="78" height="104" rx="8" fill="#fff" stroke="#e4e0d6" strokeWidth="2" />
        <rect x="36" y="70" width="78" height="56" rx="0" fill={sage} />
        <circle cx="75" cy="50" r="15" fill={C.green} />
        <path d="M63 70c2-8 7-11 12-11s10 3 12 11" fill={C.green} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x="48" y={84 + i * 12} width={i === 2 ? 30 : 54} height="5" rx="2.5" fill="#fff" opacity="0.85" />
        ))}
      </>
    ),
    cards: (
      <>
        <g transform="rotate(-14 50 80)">
          <rect x="18" y="40" width="58" height="80" rx="8" fill={C.red} opacity="0.85" />
          <path d="M37 70l20 20M57 70L37 90" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        </g>
        <rect x="52" y="24" width="58" height="80" rx="8" fill="#e4e0d6" />
        <g transform="rotate(10 100 80)">
          <rect x="74" y="38" width="62" height="84" rx="8" fill={C.green} />
          <path d="M92 80l10 10 18-20" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </>
    ),
    camera: (
      <>
        <rect x="20" y="40" width="110" height="72" rx="10" fill={C.forest} />
        <rect x="28" y="48" width="94" height="56" rx="5" fill={sage} />
        <circle cx="75" cy="70" r="11" fill={C.green} />
        <path d="M58 104c2-12 9-17 17-17s15 5 17 17" fill={C.green} />
        <circle cx="114" cy="56" r="5" fill={C.red} />
      </>
    ),
    map: (
      <>
        <path d="M18 46l36-12 42 12 36-12v76l-36 12-42-12-36 12z" fill={sage} />
        <path d="M54 34v76M96 46v76" stroke="#fff" strokeWidth="2" opacity="0.6" />
        <path d="M75 46c-13 0-22 9-22 21 0 16 22 37 22 37s22-21 22-37c0-12-9-21-22-21z" fill={C.orange} />
        <circle cx="75" cy="67" r="8" fill="#fff" />
      </>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 150 150" aria-hidden="true">
      {art[kind]}
    </svg>
  );
}

export function Icon({ d, size = 20, color = C.ink, stroke = 1.8 }: { d: string; size?: number; color?: string; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export const ICONS = {
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  phone: "M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  cal: "M4 6h16v14H4zM4 10h16M9 3v5M15 3v5",
  pin: "M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  play: "M7 4l13 8-13 8z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  filter: "M4 6h16M7 12h10M10 18h4",
  plus: "M12 5v14M5 12h14",
  briefcase: "M3 8h18v12H3zM8 8V5h8v3",
  person: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7",
};

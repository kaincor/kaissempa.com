import { Mark } from "@/components/specter/shell/Mark";

/**
 * The Specter mark beside the visualiser's cell, with the slant they share
 * drawn through both: Voice Glow's square pixel, and the parallelogram that
 * replaces it, cut at the angle of the mark's eye (7.5 across for every 43
 * up, about 9.9°).
 */
export default function CellFigure() {
  const cell = "M0.59 43.5L8.09 0.5H50.59L43.09 43.5Z";
  return (
    <div
      aria-hidden
      style={{
        display: "grid",
        gridTemplateColumns: "1fr auto 1fr",
        alignItems: "center",
        justifyItems: "center",
        gap: "clamp(16px, 4vw, 48px)",
        padding: "clamp(28px, 5vw, 56px) clamp(16px, 4vw, 40px)",
        borderRadius: 20,
        border: "1px solid #262626",
        background: "#161616",
        color: "#f5f5f5",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Mark size={96} blinkDelay={-3.1} />
        <span className="text-xs tracking-wide text-[#8f8f8f] uppercase">The mark</span>
      </div>
      <svg width="40" height="12" viewBox="0 0 40 12" fill="none" style={{ color: "#5a5a5a" }}>
        <path d="M0 6h37M32 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "clamp(14px, 3vw, 28px)" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <svg width="44" height="44" viewBox="0 0 44 44">
            <rect x="0.5" y="0.5" width="43" height="43" fill="none" stroke="#5a5a5a" strokeDasharray="3 3" />
          </svg>
          <span className="text-xs tracking-wide text-[#8f8f8f] uppercase">Voice Glow</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <svg width="52" height="44" viewBox="0 0 52 44">
            <defs>
              <linearGradient id="sp-cell" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#7c86ff" />
                <stop offset="0.55" stopColor="#af46ff" />
                <stop offset="1" stopColor="#ff4678" />
              </linearGradient>
            </defs>
            <path d={cell} fill="url(#sp-cell)" />
          </svg>
          <span className="text-xs tracking-wide text-[#8f8f8f] uppercase">Specter</span>
        </div>
      </div>
    </div>
  );
}

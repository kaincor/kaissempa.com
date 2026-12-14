import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { Liter } from "next/font/google";
import "./theme.css";
import { mobileThemeColor } from "@/lib/theme-color";
import FadeIn from "@/components/fortuna/QuickFade";
import { Mark } from "@/components/specter/shell/Mark";
import { PracticeRoom } from "@/components/specter/practice/PracticeRoom";
import AppWindow from "@/components/specter/case/AppWindow";
import UploadScreen from "@/components/specter/case/UploadScreen";
import CellFigure from "@/components/specter/case/CellFigure";
import VoiceLab from "@/components/specter/case/VoiceLab";
import { CODE, ENGINE, HERO_CAPTION, LEDE, LIVE, SECTIONS, TEAM, VOICE_GLOW, type Block, type Rich } from "@/content/specter";

// Specter's one face. One weight; the page shows weight as opacity (theme.css).
const liter = Liter({ weight: "400", subsets: ["latin"], display: "swap" });

const BG = "#121212";

export const viewport: Viewport = { themeColor: mobileThemeColor(BG) };

export const metadata: Metadata = {
  title: "Specter",
  description:
    "Negotiation prep for lawyers, 2nd place at the Pear VC × OpenAI hackathon. Kai Ssempa designed and built the frontend, and gave it a voice.",
};

const COLUMN = "min(660px, 100% - 40px)";
const WIDE = "min(1080px, 100% - 32px)";

const label = { fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: "#8f8f8f" } as const;

function Text({ rich }: { rich: Rich }) {
  return (
    <>
      {rich.map((r, i) =>
        typeof r === "string" ? (
          r
        ) : (
          <a key={i} href={r.href} target="_blank" rel="noreferrer" className="sp-link">
            {r.text}
          </a>
        ),
      )}
    </>
  );
}

function Caption({ rich }: { rich: Rich }) {
  return (
    <figcaption style={{ width: COLUMN, margin: "14px auto 0", fontSize: 14, lineHeight: 1.6, color: "#8f8f8f", textAlign: "center" }}>
      <Text rich={rich} />
    </figcaption>
  );
}

function Wide({ children, caption }: { children: React.ReactNode; caption: Rich }) {
  return (
    <FadeIn>
      <figure style={{ width: WIDE, margin: "clamp(28px, 4vw, 48px) auto" }}>
        {children}
        <Caption rich={caption} />
      </figure>
    </FadeIn>
  );
}

function render(b: Block, i: number) {
  switch (b.kind) {
    case "p":
      return (
        <FadeIn key={i}>
          <p style={{ width: COLUMN, margin: "0 auto 1.15em", fontSize: "clamp(16px, 1.25vw, 17.5px)", lineHeight: 1.7, color: "#cdcdcd" }}>
            <Text rich={b.text} />
          </p>
        </FadeIn>
      );
    case "figure":
      return (
        <Wide key={i} caption={b.caption}>
          <Image
            src={b.src}
            alt={b.alt}
            width={b.w}
            height={b.h}
            sizes="(max-width: 1112px) 100vw, 1080px"
            style={{ display: "block", width: "100%", height: "auto", borderRadius: 16, border: "1px solid #262626" }}
          />
        </Wide>
      );
    case "window":
      return (
        <Wide key={i} caption={b.caption}>
          <AppWindow active="Upload" height="min(640px, 80svh)">
            <UploadScreen />
          </AppWindow>
        </Wide>
      );
    case "cell":
      return (
        <Wide key={i} caption={b.caption}>
          <CellFigure />
        </Wide>
      );
    case "lab":
      return (
        <Wide key={i} caption={b.caption}>
          <VoiceLab />
        </Wide>
      );
  }
}

export default function SpecterPage() {
  return (
    <main className="specter flex-1" style={{ paddingBottom: "clamp(64px, 10vw, 120px)" }}>
      {/* The navbar sits outside the page's wrapper, so its face goes on :root. */}
      <style>{`:root { --sp-liter: ${liter.style.fontFamily}; }`}</style>

      <header style={{ padding: "clamp(108px, 15vh, 150px) 0 0", textAlign: "center" }}>
        <FadeIn>
          <div style={{ display: "flex", justifyContent: "center", color: "#f5f5f5" }}>
            <Mark size={64} />
          </div>
          <h1 style={{ margin: "18px 0 0", fontSize: "clamp(40px, 6vw, 64px)", fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.05 }}>Specter</h1>
        </FadeIn>
        <FadeIn>
          <p style={{ width: COLUMN, margin: "18px auto 0", fontSize: "clamp(16px, 1.35vw, 18px)", lineHeight: 1.65, color: "#cdcdcd" }}>{LEDE}</p>
        </FadeIn>
        <FadeIn>
          <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 24 }}>
            <a href={LIVE} target="_blank" rel="noreferrer" className="rounded-full bg-[#f5f5f5] px-4 py-2 text-sm font-medium text-[#121212] transition-opacity hover:opacity-90">
              Try it live
            </a>
            <a href={CODE} target="_blank" rel="noreferrer" className="rounded-full border border-[#262626] px-4 py-2 text-sm text-[#f5f5f5] transition-colors hover:bg-[#222222]">
              See the code
            </a>
          </div>
        </FadeIn>
      </header>

      <figure style={{ width: WIDE, margin: "clamp(36px, 5vw, 56px) auto clamp(56px, 8vw, 96px)" }}>
        <AppWindow active="Practice" height="min(680px, 82svh)">
          <PracticeRoom className="flex h-full flex-col px-4 pb-4" />
        </AppWindow>
        <Caption rich={[HERO_CAPTION]} />
      </figure>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} style={{ marginTop: "clamp(56px, 8vw, 104px)" }}>
          <FadeIn>
            <h2 style={{ width: COLUMN, margin: "0 auto 22px", fontSize: "clamp(26px, 3vw, 34px)", fontWeight: 400, letterSpacing: "-0.015em", lineHeight: 1.15 }}>
              {s.title}
            </h2>
          </FadeIn>
          {s.blocks.map(render)}
        </section>
      ))}

      <section style={{ width: COLUMN, margin: "clamp(64px, 9vw, 112px) auto 0", paddingTop: 28, borderTop: "1px solid #262626" }}>
        <FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 28, fontSize: 14, lineHeight: 1.7, color: "#cdcdcd" }}>
            <div>
              <p style={label}>Team</p>
              <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
                {TEAM.map((n) => (
                  <li key={n}>
                    {n}
                    {n === "Kai Ssempa" ? <span style={{ color: "#8f8f8f" }}>, design and frontend</span> : null}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p style={label}>Recognition</p>
              <p style={{ margin: "8px 0 0" }}>2nd place, Pear VC × OpenAI hackathon</p>
              <p style={{ ...label, marginTop: 20 }}>Built with</p>
              <p style={{ margin: "8px 0 0" }}>Next.js, React, TypeScript and Tailwind, set in Liter</p>
            </div>
            <div>
              <p style={label}>Links</p>
              <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
                <li>
                  <a className="sp-link" href={LIVE} target="_blank" rel="noreferrer">Live site</a>
                </li>
                <li>
                  <a className="sp-link" href={CODE} target="_blank" rel="noreferrer">Frontend code</a>
                </li>
                <li>
                  <a className="sp-link" href={ENGINE} target="_blank" rel="noreferrer">Backend and write-up</a>
                </li>
                <li>
                  <a className="sp-link" href={VOICE_GLOW} target="_blank" rel="noreferrer">Voice Glow by Jakub Antalik</a>
                </li>
              </ul>
            </div>
          </div>
        </FadeIn>
      </section>
    </main>
  );
}

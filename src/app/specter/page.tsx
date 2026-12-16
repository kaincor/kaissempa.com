import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { Liter } from "next/font/google";
import { OpenAI, Pear } from "@/components/specter/case/Sponsors";
import "./theme.css";
import { mobileThemeColor } from "@/lib/theme-color";
import FadeIn from "@/components/fortuna/QuickFade";
import Stagger from "@/components/specter/case/Stagger";
import { Mark } from "@/components/specter/shell/Mark";
import { PracticeRoom } from "@/components/specter/practice/PracticeRoom";
import AppWindow from "@/components/specter/case/AppWindow";
import UploadScreen from "@/components/specter/case/UploadScreen";
import CellFigure from "@/components/specter/case/CellFigure";
import VoiceLab from "@/components/specter/case/VoiceLab";
import MacBook from "@/components/specter/case/MacBook";
import { CODE, ENGINE, LANGUAGES, LEDE, LIVE, SECTIONS, TEAM, type Block, type Rich } from "@/content/specter";

// Specter's one face. One weight; the page shows weight as opacity (theme.css).
const liter = Liter({ weight: "400", subsets: ["latin"], display: "swap" });

const BG = "#121212";

export const viewport: Viewport = { themeColor: mobileThemeColor(BG) };

export const metadata: Metadata = {
  title: "Specter",
  description: "Negotiation prep for lawyers, 2nd place at the Pear VC × OpenAI hackathon. Kai Ssempa designed and built the frontend, and gave it a voice.",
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

function Wide({ children, caption, width = WIDE }: { children: React.ReactNode; caption: Rich; width?: string }) {
  return (
    <FadeIn>
      <figure style={{ width, margin: "clamp(28px, 4vw, 48px) auto" }}>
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
        <Stagger key={i}>
          <p style={{ width: COLUMN, margin: "0 auto 1.15em", fontSize: "clamp(16px, 1.25vw, 17.5px)", lineHeight: 1.7, color: "#cdcdcd" }}>
            <Text rich={b.text} />
          </p>
        </Stagger>
      );
    case "figure":
      return (
        // Images sit in the text's column. The diagrams are drawn on the
        // page's own black, so they go in bare, with no frame.
        <Wide key={i} caption={b.caption} width={COLUMN}>
          <Image
            src={b.src}
            alt={b.alt}
            width={b.w}
            height={b.h}
            sizes="(max-width: 700px) 100vw, 660px"
            style={{ display: "block", width: "100%", height: "auto", ...(b.bare ? {} : { borderRadius: 16, border: "1px solid #262626" }) }}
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
        <Stagger>
          <div style={{ display: "flex", justifyContent: "center", color: "#f5f5f5" }}>
            <Mark size={64} flame />
          </div>
        </Stagger>
        <Stagger>
          <h1 style={{ margin: "18px 0 0", fontSize: "clamp(40px, 6vw, 64px)", fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.05 }}>Specter</h1>
        </Stagger>
        <Stagger>
          <p style={{ width: COLUMN, margin: "18px auto 0", fontSize: "clamp(16px, 1.35vw, 18px)", lineHeight: 1.65, color: "#cdcdcd" }}>
            {LEDE.split("Pear × OpenAI").flatMap((part, i) => (i === 0 ? [part] : [<Pear key="pear" />, " × ", <OpenAI key="openai" />, part]))}
          </p>
        </Stagger>
        <Stagger>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginTop: 24 }}>
            <a href={LIVE} target="_blank" rel="noreferrer" className="rounded-full bg-[#f5f5f5] px-4 py-2 text-sm font-medium text-[#121212] transition-opacity hover:opacity-90">
              See the demo
            </a>
            {/* The full project, backend and write-up, on GitHub. */}
            <a
              href={ENGINE}
              target="_blank"
              rel="noreferrer"
              aria-label="Specter on GitHub"
              title="Specter on GitHub"
              className="grid size-9 place-items-center rounded-full border border-[#2e2e2e] bg-[#1f1f1f] text-[#f5f5f5] transition-colors hover:bg-[#2a2a2a]"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
                <path d="M12 1.8a10.2 10.2 0 0 0-3.2 19.9c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.3-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.5-1.3.1-2.7 0 0 .9-.3 2.8 1a9.7 9.7 0 0 1 5.1 0c1.9-1.3 2.8-1 2.8-1 .6 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.7 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10.2 10.2 0 0 0 12 1.8Z" />
              </svg>
            </a>
          </div>
        </Stagger>
      </header>

      <figure style={{ width: WIDE, margin: "clamp(36px, 5vw, 56px) auto clamp(56px, 8vw, 96px)" }}>
        {/* Practice, playing on its own, on a laptop. */}
        <MacBook>
          <AppWindow active="Practice" height="100%" still flush>
            <PracticeRoom className="flex h-full flex-col px-4 pb-4" loop />
          </AppWindow>
        </MacBook>
      </figure>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} style={{ marginTop: "clamp(56px, 8vw, 104px)" }}>
          <Stagger>
            <h2 style={{ width: COLUMN, margin: "0 auto 22px", fontSize: "clamp(26px, 3vw, 34px)", fontWeight: 400, letterSpacing: "-0.015em", lineHeight: 1.15 }}>{s.title}</h2>
          </Stagger>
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
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <div>
              <p style={label}>Recognition</p>
              <p style={{ margin: "8px 0 0" }}>2nd place, Pear VC × OpenAI hackathon</p>
              <p style={{ ...label, marginTop: 20 }}>Languages</p>
              {/* GitHub's language bar for the backend repo, and its key. */}
              <div style={{ display: "flex", height: 6, margin: "10px 0 10px", borderRadius: 3, overflow: "hidden", gap: 1 }}>
                {LANGUAGES.map((l) => (
                  <span key={l.name} style={{ flex: `${l.share} 0 0`, minWidth: 2, background: l.color }} />
                ))}
              </div>
              <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                {LANGUAGES.map((l) => (
                  <li key={l.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: l.color, flex: "none" }} />
                    {l.name} <span style={{ color: "#8f8f8f" }}>{l.share}%</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p style={label}>Links</p>
              <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
                <li>
                  <a className="sp-link" href={LIVE} target="_blank" rel="noreferrer">
                    Demo
                  </a>
                </li>
                <li>
                  <a className="sp-link" href={CODE} target="_blank" rel="noreferrer">
                    Frontend code
                  </a>
                </li>
                <li>
                  <a className="sp-link" href={ENGINE} target="_blank" rel="noreferrer">
                    Backend code
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </FadeIn>
      </section>
    </main>
  );
}

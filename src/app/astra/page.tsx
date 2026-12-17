import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { Syne } from "next/font/google";
import { mobileThemeColor } from "@/lib/theme-color";
import FadeIn from "@/components/fortuna/QuickFade";
import MacBook from "@/components/specter/case/MacBook";
import { CODE, CREATORS, PLAY, SECTIONS, type Block } from "@/content/astra";

// The wordmark's stand-in face, the same as the thumbnail's, until Kai picks one.
const syne = Syne({ weight: "700", subsets: ["latin"], display: "swap" });

/** The present world's night, its pale text, and the rift's magenta edge. */
const BG = "#0a0810";
const INK = "#ece7f2";
const BODY = "#c9c2d4";
const MUTED = "#8c8499";
const RIFT = "#b84fd6";
const LINE = "#2a2236";

export const viewport: Viewport = { themeColor: mobileThemeColor(BG) };

export const metadata: Metadata = {
  title: "Astra",
  description: "A first-person puzzle game in Unity about moving between two timelines, made by Nolawi Ayelework, Evan Hsu, Zander Majercik and Kai Ssempa.",
};

const COLUMN = "min(660px, 100% - 40px)";
const WIDE = "min(1080px, 100% - 32px)";

const caption = { margin: "12px 0 0", fontSize: 14, lineHeight: 1.6, color: MUTED, textAlign: "center" } as const;

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
      <path d="M12 1.8a10.2 10.2 0 0 0-3.2 19.9c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.6 1 1.6 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.3-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.5-1.3.1-2.7 0 0 .9-.3 2.8 1a9.7 9.7 0 0 1 5.1 0c1.9-1.3 2.8-1 2.8-1 .6 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.7 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10.2 10.2 0 0 0 12 1.8Z" />
    </svg>
  );
}

function render(b: Block, i: number) {
  switch (b.kind) {
    case "p":
      return (
        <FadeIn key={i}>
          <p style={{ width: COLUMN, margin: "0 auto 1.15em", fontSize: "clamp(16px, 1.25vw, 17.5px)", lineHeight: 1.7, color: BODY }}>{b.text}</p>
        </FadeIn>
      );
    case "group":
      return (
        <FadeIn key={i}>
          <p style={{ width: COLUMN, margin: "clamp(36px, 5vw, 56px) auto 6px", fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: RIFT }}>{b.text}</p>
        </FadeIn>
      );
    case "h4":
      return (
        <FadeIn key={i}>
          <h4 className={syne.className} style={{ width: COLUMN, margin: "22px auto 10px", fontSize: "clamp(19px, 1.8vw, 22px)", fontWeight: 700, color: INK }}>
            {b.text}
          </h4>
        </FadeIn>
      );
    case "playtest":
      return (
        <FadeIn key={i}>
          <div style={{ width: COLUMN, margin: "0 auto 1.4em" }}>
            <h4 className={syne.className} style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 700, color: INK }}>
              {b.title}
            </h4>
            <p style={{ margin: 0, fontSize: "clamp(16px, 1.25vw, 17.5px)", lineHeight: 1.7, color: BODY }}>{b.text}</p>
          </div>
        </FadeIn>
      );
    case "link":
      return (
        <FadeIn key={i}>
          <p style={{ width: COLUMN, margin: "0 auto 1.15em", fontSize: "clamp(16px, 1.25vw, 17.5px)", lineHeight: 1.7 }}>
            <a href={b.href} target="_blank" rel="noreferrer" className="as-link">
              {b.text}
            </a>
          </p>
        </FadeIn>
      );
    case "video":
      return (
        <FadeIn key={i}>
          <figure style={{ width: "min(820px, 100% - 32px)", margin: "clamp(28px, 4vw, 48px) auto clamp(32px, 4.5vw, 56px)" }}>
            {/* On the same laptop as the footage up top. Contained, not
                cropped: the recording and the screen are near enough the
                same shape that nothing is lost and no bars show. */}
            <MacBook bare>
              <video
                src={b.src}
                poster={b.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={b.alt}
                style={{ display: "block", width: "100%", height: "100%", objectFit: "contain", background: "#000" }}
              />
            </MacBook>
            {b.caption ? <figcaption style={{ ...caption, marginTop: 16 }}>{b.caption}</figcaption> : null}
          </figure>
        </FadeIn>
      );
    case "images": {
      const width = b.narrow ? "min(360px, 100% - 40px)" : b.items.length > 1 && !b.stack ? WIDE : COLUMN;
      return (
        <FadeIn key={i}>
          <figure style={{ width, margin: "clamp(24px, 3.5vw, 40px) auto clamp(28px, 4vw, 48px)" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: b.stack ? "1fr" : `repeat(auto-fit, minmax(min(100%, ${b.items.length > 2 ? 240 : 300}px), 1fr))`,
                gap: "clamp(10px, 1.4vw, 16px)",
                alignItems: "center",
              }}
            >
              {b.items.map((it) => (
                <Image
                  key={it.src}
                  src={it.src}
                  alt={it.alt}
                  width={it.w}
                  height={it.h}
                  sizes={b.narrow ? "360px" : b.items.length > 1 && !b.stack ? "(max-width: 700px) 100vw, 540px" : "(max-width: 700px) 100vw, 660px"}
                  style={{ display: "block", width: "100%", height: "auto", borderRadius: 10, border: `1px solid ${LINE}` }}
                />
              ))}
            </div>
            {b.caption ? <figcaption style={caption}>{b.caption}</figcaption> : null}
          </figure>
        </FadeIn>
      );
    }
  }
}

export default function AstraPage() {
  return (
    <main className="flex-1" style={{ background: BG, color: INK, paddingBottom: "clamp(64px, 10vw, 120px)" }}>
      {/* The navbar sits outside the page's wrapper, so its face goes on :root. */}
      <style>{`
        :root { --as-syne: ${syne.style.fontFamily}; }
        body { background-color: ${BG}; }
        .as-link { color: ${INK}; text-decoration: underline; text-decoration-color: ${RIFT}; text-underline-offset: 3px; text-decoration-thickness: 1.5px; transition: color 0.2s; }
        .as-link:hover { color: ${RIFT}; }
      `}</style>

      <header style={{ padding: "clamp(108px, 15vh, 150px) 0 0", textAlign: "center" }}>
        <FadeIn>
          <h1 className={syne.className} style={{ margin: 0, fontSize: "clamp(56px, 9vw, 104px)", fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1 }}>
            Astra
          </h1>
        </FadeIn>
        <FadeIn>
          <p style={{ width: COLUMN, margin: "20px auto 0", fontSize: "clamp(15px, 1.25vw, 17px)", lineHeight: 1.6, color: BODY }}>
            <span style={{ color: MUTED }}>Creators: </span>
            {CREATORS.join(", ")}
          </p>
        </FadeIn>
        <FadeIn>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginTop: 24 }}>
            <a href={PLAY} target="_blank" rel="noreferrer" className="rounded-full px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90" style={{ background: INK, color: BG }}>
              Play Here!
            </a>
            <a
              href={CODE}
              target="_blank"
              rel="noreferrer"
              aria-label="Astra on GitHub"
              title="Astra on GitHub"
              className="grid size-9 place-items-center rounded-full transition-colors hover:bg-[#2a2236]"
              style={{ border: `1px solid ${LINE}`, background: "#17121f", color: INK }}
            >
              <GitHubIcon />
            </a>
          </div>
        </FadeIn>
      </header>

      <figure style={{ width: WIDE, margin: "clamp(36px, 5vw, 56px) auto clamp(40px, 6vw, 72px)" }}>
        {/* My own footage of the game, on a laptop. */}
        <MacBook bare>
          <video
            src="/astra/thumb.mp4"
            poster="/astra/thumb-poster.webp"
            autoPlay
            muted
            loop
            playsInline
            aria-label="Walking through Astra in first person"
            style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
          />
        </MacBook>
      </figure>

      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} style={{ marginTop: "clamp(56px, 8vw, 96px)" }}>
          <FadeIn>
            <h2 className={syne.className} style={{ width: COLUMN, margin: "0 auto 22px", fontSize: "clamp(28px, 3.2vw, 38px)", fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1.15 }}>
              {s.title}
            </h2>
          </FadeIn>
          {s.blocks.map(render)}
        </section>
      ))}

      <section style={{ width: COLUMN, margin: "clamp(64px, 9vw, 112px) auto 0", paddingTop: 28, borderTop: `1px solid ${LINE}` }}>
        <FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 28, fontSize: 14, lineHeight: 1.7, color: BODY }}>
            <div>
              <p style={{ fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: MUTED }}>Creators</p>
              <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
                {CREATORS.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <div>
              <p style={{ fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: MUTED }}>Links</p>
              <ul style={{ margin: "8px 0 0", padding: 0, listStyle: "none" }}>
                <li>
                  <a className="as-link" href={PLAY} target="_blank" rel="noreferrer">
                    Play it on itch.io
                  </a>
                </li>
                <li>
                  <a className="as-link" href={CODE} target="_blank" rel="noreferrer">
                    Code on GitHub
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

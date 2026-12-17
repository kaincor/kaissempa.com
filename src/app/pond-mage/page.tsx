import type { Metadata, Viewport } from "next";
import Image from "next/image";
import { preload } from "react-dom";
import "./theme.css";
import { mobileThemeColor } from "@/lib/theme-color";
import PondScene from "@/components/pond-mage/PondScene";
import FadeIn from "@/components/fortuna/FadeIn";
import SwipeDeck from "@/components/SwipeDeck";
import RoseHeading from "@/components/pond-mage/RoseHeading";
import DropCap from "@/components/pond-mage/DropCap";
import PondNight from "@/components/pond-mage/PondNight";
import PaperDeal from "@/components/pond-mage/PaperDeal";
import PaperSwap from "@/components/pond-mage/PaperSwap";
import Scribble from "@/components/pond-mage/Scribble";
import { CREDITS, DESK, DESK_ROSE, LEDE, SECTIONS, type Figure } from "@/content/pond-mage";
import { Libre_Baskerville } from "next/font/google";

// The body copy: a bookish serif to sit under the blackletter headings.
const baskerville = Libre_Baskerville({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], display: "swap" });

/** The night: the render's sky, taken darker so the render glows against it. */
const NIGHT = "#140b17";
/** Where the page has faded to by its foot: dusk. The footer carries it on (CaseStudyFooter). */
const DUSK = "#3a2747";
/** Kai's lettering colour, for the headings. */
const GOLD = "#efd48c";
const TEXT = "rgba(240, 232, 244, 0.86)";

export const viewport: Viewport = { themeColor: mobileThemeColor(NIGHT) };

export const metadata: Metadata = {
  title: "The Pond Mage",
  description:
    "A young mage practises her magic by the pond's edge: a 3D scene Kai Ssempa modelled, textured and lit in Blender.",
};

const COLUMN = "min(680px, 100% - 40px)";
const WIDE = "min(1040px, 100% - 40px)";


function Fig({ f, sizes, bare, tilt = -0.8 }: { f: Figure; sizes: string; bare?: boolean; tilt?: number }) {
  return (
    <figure style={{ margin: 0 }}>
      {f.paper ? (
        // Printed on a sheet of handmade paper, set down a touch askew; the
        // shadow follows the sheet's torn edges.
        <Image
          src={f.paper.src}
          alt={f.caption}
          width={f.paper.w}
          height={f.paper.h}
          sizes={sizes}
          quality={85}
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            transform: `rotate(${tilt}deg)`,
            filter: "drop-shadow(4px 12px 14px rgba(8, 2, 14, 0.5)) drop-shadow(0 2px 3px rgba(8, 2, 14, 0.35))",
          }}
        />
      ) : (
        <Image
          src={f.src}
          alt={f.caption}
          width={f.w}
          height={f.h}
          sizes={sizes}
          quality={85}
          style={{ width: "100%", height: "auto", display: "block", borderRadius: 6 }}
        />
      )}
      {bare ? null : (
      <Scribble
        as="figcaption"
        text={f.caption}
        style={{ margin: 0, marginTop: f.paper ? 18 : 10, fontFamily: baskerville.style.fontFamily, fontSize: 13.5, lineHeight: 1.55, color: "rgba(240, 232, 244, 0.62)" }}
      />
      )}
    </figure>
  );
}

export default function PondMagePage() {
  // The headings and the navbar are set in Kaisteel (theme.css).
  preload("/pond-mage/fonts/Kaisteel-Regular.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <main
      className="flex-1"
      style={{
        // Night under the render, fading the whole way down to dusk.
        backgroundColor: NIGHT,
        backgroundImage: `linear-gradient(to bottom, ${NIGHT} 0%, ${NIGHT} 10%, ${DUSK} 100%)`,
        color: TEXT,
        // Its own stacking context, so the fireflies (z-index -1) sit above
        // this background and under everything on it.
        isolation: "isolate",
      }}
    >
      {/* The footer is clear on this page so the fireflies carry on behind
          the thumbnails; the page's foot is dusk under it. */}
      <style>{`body { background-color: ${DUSK}; }`}</style>
      <PondNight />
      {/* Kai's rough edge for the Kaisteel lettering (Figma: texture, size
          2.5, radius 4 at the title's 157px), scaled to the headings' size. */}
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        <filter id="pm-rough-text" x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {/* The render, edge to edge. At its own 16:9 across the full width,
          and no taller than the screen: on a screen wider than 16:9 it is
          cropped a little top and bottom, centred, rather than shrunk to
          leave bands at the sides. */}
      <section style={{ position: "relative", height: "min(56.25vw, 100svh)", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            width: "100%",
            top: "50%",
            transform: "translateY(-50%)",
            aspectRatio: "16 / 9",
          }}
        >
          <PondScene priority />
        </div>
        {/* Lets the render's foot settle into the page. */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "14%",
            background: `linear-gradient(to bottom, transparent, ${NIGHT})`,
            pointerEvents: "none",
          }}
        />
      </section>

      {/* Short at the foot: the first section has no heading, and runs on
          close under the rule. */}
      <section style={{ padding: "clamp(48px, 8vh, 96px) 0 clamp(20px, 3vh, 32px)" }}>
        <div style={{ width: COLUMN, margin: "0 auto" }}>
          <FadeIn>
            <h1 className="sr-only">The Pond Mage</h1>
            <p
              style={{
                margin: "0 0 clamp(28px, 4vh, 40px)",
                fontFamily: "var(--pm-kaisteel)",
                fontWeight: 400,
                fontSize: "clamp(22px, 2.6vw, 30px)",
                lineHeight: 1.3,
                color: GOLD,
                textAlign: "center",
                textWrap: "balance",
              }}
            >
              <span className="pm-gold pm-rough">{LEDE}</span>
            </p>
          </FadeIn>
          {/* A single rule under the line. */}
          <div aria-hidden="true" style={{ borderTop: "1px solid rgba(184, 150, 196, 0.28)" }} />
        </div>
      </section>

      {SECTIONS.map((s) => {
        const many = (s.figures?.length ?? 0) > 1;
        return (
          <section
            key={s.id}
            id={s.id}
            style={{ padding: s.hideTitle || s.cont ? "0 0 clamp(36px, 6vh, 64px)" : "clamp(36px, 6vh, 64px) 0" }}
          >
            <div style={{ width: COLUMN, margin: "0 auto" }}>
              {s.cont ? null : s.hideTitle ? (
                <h2 className="sr-only">{s.title}</h2>
              ) : (
                <FadeIn>
                  <h2
                    style={{
                      margin: "0 0 18px",
                      fontFamily: "var(--pm-kaisteel)",
                      fontWeight: 400,
                      fontSize: "clamp(30px, 3vw, 38px)",
                      lineHeight: 1.2,
                      color: GOLD,
                      // Set to the right of the column, ending where the text does.
                      textAlign: "right",
                    }}
                  >
                    {s.rose ? <RoseHeading text={s.title} rose={s.rose} /> : <span className="pm-gold pm-rough">{s.title}</span>}
                  </h2>
                </FadeIn>
              )}
              {s.body.map((p, i) => (
                <FadeIn key={i}>
                  <p style={{ margin: i > 0 || s.cont ? "0 0 1em" : s.hideTitle ? "calc(0.455 * 1.65em) 0 1em" : "calc(0.955 * 1.65em) 0 1em", fontFamily: baskerville.style.fontFamily, fontSize: "clamp(16px, 1.25vw, 18px)", lineHeight: 1.65 }}>
                    {i === 0 && !s.cont ? <DropCap text={p} /> : p}
                  </p>
                </FadeIn>
              ))}
            </div>
            {s.paper ? (
              // Clipped at the sides: the deck waits off the right of the screen.
              <div style={{ padding: "clamp(28px, 5vh, 56px) 0 16px", overflowX: "clip" }}>
                <PaperDeal photos={s.paper} />
              </div>
            ) : null}
            {s.deck ? (
              <div style={{ display: "flex", justifyContent: "center", padding: "clamp(24px, 4vh, 40px) 0 8px" }}>
                <SwipeDeck
                  cards={s.deck.map((d) => ({ src: `/pond-mage/lagunita/${d.src}.jpg`, alt: d.alt }))}
                  sizes="(max-width: 640px) 70vw, 340px"
                  radius={10}
                  shadow="0 18px 40px rgba(0, 0, 0, 0.55)"
                  label="Kai's photos of Lake Lagunita"
                  style={{ width: "min(64vw, 320px)", aspectRatio: "3 / 4" }}
                />
              </div>
            ) : null}
            {s.figures && s.layout === "swap" && s.figures.length === 2 ? (
              // Two sheets taking turns in front.
              <div style={{ width: "min(720px, 100% - 40px)", margin: "clamp(20px, 3vh, 32px) auto 0" }}>
                <PaperSwap
                  sheets={[0, 1].map((i) => {
                    const f = s.figures![i];
                    return { src: f.paper?.src ?? f.src, w: f.paper?.w ?? f.w, h: f.paper?.h ?? f.h, alt: f.caption };
                  }) as [{ src: string; w: number; h: number; alt: string }, { src: string; w: number; h: number; alt: string }]}
                  widths={["66%", "96%"]}
                />
              </div>
            ) : s.figures ? (
              <div
                style={{
                  width: WIDE,
                  margin: "clamp(20px, 3vh, 32px) auto 0",
                  display: "grid",
                  gridTemplateColumns: s.layout === "row" ? `repeat(${s.figures.length}, 1fr)` : many ? "repeat(auto-fit, minmax(min(100%, 300px), 1fr))" : "1fr",
                  gap: "clamp(12px, 2.4vw, 28px)",
                  alignItems: s.layout === "row" ? "center" : "start",
                }}
              >
                {s.figures.map((f, i) => (
                  <FadeIn key={f.src}>
                    <Fig
                      f={f}
                      bare={!!s.caption}
                      tilt={s.layout === "row" ? [-2, 1.6, -1.2, 2, -1.6][i % 5] : undefined}
                      sizes={many ? "(max-width: 700px) 100vw, 520px" : "(max-width: 1080px) 100vw, 1040px"}
                    />
                  </FadeIn>
                ))}
              </div>
            ) : null}
            {s.caption ? (
              <FadeIn>
                <Scribble
                  text={s.caption}
                  style={{ width: s.layout === "swap" ? "min(720px, 100% - 40px)" : WIDE, margin: s.layout === "swap" ? "18px auto 0" : "10px auto 0", fontFamily: baskerville.style.fontFamily, fontSize: 13.5, lineHeight: 1.55, color: "rgba(240, 232, 244, 0.62)" }}
                />
              </FadeIn>
            ) : null}
          </section>
        );
      })}

      {/* At the desk: the hours, in photos. */}
      <section style={{ padding: "clamp(36px, 6vh, 64px) 0" }}>
        <div style={{ width: COLUMN, margin: "0 auto" }}>
          <FadeIn>
            <h2 style={{ margin: "0 0 18px", fontFamily: "var(--pm-kaisteel)", fontWeight: 400, fontSize: "clamp(30px, 3vw, 38px)", lineHeight: 1.2, color: GOLD, textAlign: "right" }}>
              <RoseHeading text="At the desk" rose={DESK_ROSE} />
            </h2>
          </FadeIn>
        </div>
        {/* Five sheets in a row, each set down a little askew. */}
        <div style={{ width: WIDE, margin: "0 auto", display: "grid", gridTemplateColumns: `repeat(${DESK.length}, 1fr)`, gap: "clamp(6px, 1.6vw, 18px)", alignItems: "center" }}>
          {DESK.map((d, i) => (
            <FadeIn key={d.src}>
              <Image
                src={`/pond-mage/desk/${d.src}-paper.webp`}
                alt="Kai's screen, with the Pond Mage open in Blender"
                width={533}
                height={900}
                sizes="(max-width: 700px) 20vw, 210px"
                quality={82}
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  transform: `rotate(${[-2.2, 1.4, -1, 2, -1.6][i % 5]}deg)`,
                  filter: "drop-shadow(3px 10px 12px rgba(8, 2, 14, 0.5)) drop-shadow(0 2px 3px rgba(8, 2, 14, 0.35))",
                }}
              />
            </FadeIn>
          ))}
        </div>
      </section>

      <section style={{ padding: "clamp(36px, 6vh, 64px) 0" }}>
        <div style={{ width: WIDE, margin: "0 auto" }}>
          <FadeIn>
            <Fig f={{ src: "/pond-mage/final.jpg", w: 1920, h: 1080, caption: "The final render." }} sizes="(max-width: 1080px) 100vw, 1040px" />
          </FadeIn>
        </div>
      </section>

      <section style={{ padding: "clamp(24px, 4vh, 48px) 0 clamp(72px, 12vh, 140px)" }}>
        <div style={{ width: COLUMN, margin: "0 auto", fontFamily: "var(--font-body)", fontSize: 14.5, lineHeight: 1.6 }}>
          <FadeIn>
            <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "max-content 1fr", columnGap: "clamp(16px, 3vw, 32px)", rowGap: 12 }}>
              {CREDITS.map((c) => (
                <div key={c.label} style={{ display: "contents" }}>
                  <dt style={{ fontFamily: "var(--pm-kaisteel)", fontSize: 19, lineHeight: 1.25, color: GOLD }}>
                    <span className="pm-gold pm-rough">{c.label}</span>
                  </dt>
                  <dd style={{ margin: 0 }}>
                    {c.items.map((it, i) => (
                      <span key={it.href}>
                        {i ? ", " : null}
                        <a href={it.href} target="_blank" rel="noreferrer" style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3, textDecorationColor: "rgba(184, 150, 196, 0.6)" }}>
                          {it.name}
                        </a>
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </FadeIn>
        </div>
      </section>
    </main>
  );
}

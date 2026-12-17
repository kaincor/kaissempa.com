"use client";

import Link from "next/link";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import CloudDrift from "@/components/CloudDrift";
import SectionHeading from "@/components/SectionHeading";
import FortunaThumb from "@/components/FortunaThumb";
import MintSlideshow from "@/components/MintSlideshow";
import MotwScene from "@/components/motw/MotwScene";
import PondScene from "@/components/pond-mage/PondScene";
import SpecterThumb from "@/components/specter/case/SpecterThumb";
import AstraThumb from "@/components/astra/AstraThumb";

/** Every box is 2:1 and 1120 wide at most, matching the Framer build. */
const MAX_WIDTH = 1120;
const RADIUS = 20;
/**
 * Space between the boxes, and between the heading and the first of them.
 *
 * Responsive rather than fixed, and tight: Kai found 75px loose even beside a
 * 560px-tall box, so desktop tops out at 40px. A phone keeps its 30px.
 */
const GAP = "clamp(30px, 3vw, 40px)";

/** Where the case studies point until the real pages exist. */
const WIP = "/wip";

/**
 * Per-project shadow colours, taken from the Framer colour styles rather than
 * sampled by eye: Zorzal Wine is the exact fill in zorzal-typography.svg, and
 * Fortuna Green is that project's accent.
 *
 * Coloured shadows need more alpha than black to carry the same weight — a
 * mid-tone at 0.45 reads considerably lighter than black at 0.45.
 */
const ZORZAL_WINE = { rgb: "152 60 68", alpha: 0.6 };
const FORTUNA_GREEN = { rgb: "105 189 69", alpha: 0.62 };
const POND_MAGE_PURPLE = { rgb: "157 114 170", alpha: 0.62 };
/** The red of the MINT wordmark on the kitchen covers. */
const MINT_RED = { rgb: "182 38 42", alpha: 0.6 };
/** Specter's counsel violet, the colour its voice leans to. */
const SPECTER_GLOW = { rgb: "124 134 255", alpha: 0.45 };

/** The red of the Mark of the Witch box's title. */
const MOTW_RED = { rgb: "157 44 40", alpha: 0.55 };

/**
 * A line or two about each project, shown under its thumbnail on the Work
 * page. `filler` marks copy Kai has yet to write: faded and tagged, so it
 * cannot pass for the real thing.
 */
type Info = { role: string; year: string; blurb: string; filler?: boolean };
const INFO: Record<string, Info> = {
  Fortuna: {
    role: "Product designer",
    year: "2022",
    blurb: "A swipe-to-work app that launched in Miami. I worked on the brand, the app, and everything in between.",
  },
  Specter: {
    role: "Design and frontend",
    year: "2024",
    blurb: "Negotiation prep for lawyers, and 2nd place at the Pear VC × OpenAI hackathon. I designed and built the frontend, and gave it a voice.",
  },
  Zorzal: { role: "Role", year: "Year", blurb: "A line about the project, and what you did on it.", filler: true },
  "Mark of the Witch": {
    role: "Packaging and renders",
    year: "2025",
    blurb: "A social deduction card game set in a witch hunt. I made the box and the renders.",
  },
  "Mint Magazine": { role: "Role", year: "Year", blurb: "A line about the project, and what you did on it.", filler: true },
  "Pond Mage": {
    role: "3D modeling",
    year: "2024",
    blurb: "A young mage practises her magic by the pond at night. Modelled, textured and lit in Blender.",
  },
};

/**
 * `detailed` is the Work page: the same thumbnails, each with its role, year
 * and a line about it, and the heading set as the page's own title.
 */
export default function ProjectsAndProducts({ detailed = false }: { detailed?: boolean } = {}) {
  const info = (label: string) => (detailed ? INFO[label] : undefined);
  return (
    <section
      id="work"
      style={{
        // Clears the floating navbar when the Work link scrolls here.
        scrollMarginTop: 40,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        // Small, because the lift the block above sheds already leaves about
        // 180px of grey between the last thumbnail and the section below.
        padding: "0 10px 24px",
        gap: GAP,
      }}
    >
      <SectionHeading paddingTop={detailed ? "clamp(110px, 18svh, 170px)" : 40} as={detailed ? "h1" : undefined}>
        Projects &amp; Products
      </SectionHeading>

      <ProjectThumbs info={info} />
    </section>
  );
}

/**
 * The thumbnails, in order. Shared by the homepage (one column, each up
 * to MAX_WIDTH) and the footer of every case study (`fill`: a grid, each
 * filling its cell). `sizes` and `maxWidth` tell the images how large they
 * end up on screen.
 */
export function ProjectThumbs({
  info = () => undefined,
  fill = false,
  sizes = `(max-width: ${MAX_WIDTH}px) 100vw, ${MAX_WIDTH}px`,
  maxWidth = MAX_WIDTH,
}: {
  info?: (label: string) => Info | undefined;
  fill?: boolean;
  sizes?: string;
  maxWidth?: number;
}) {
  return (
    <>
      <Thumb fill={fill} label="Fortuna" href={null} shadow={FORTUNA_GREEN} info={info("Fortuna")}>
        <FortunaThumb href="/fortuna" label="Fortuna" />
      </Thumb>

      <Thumb fill={fill} label="Specter" href="/specter" background="#000000" shadow={SPECTER_GLOW} info={info("Specter")}>
        <SpecterThumb />
      </Thumb>

      <Thumb fill={fill} label="Astra" href="/astra" background="#050507" info={info("Astra")}>
        <AstraThumb />
      </Thumb>

      <Thumb fill={fill} label="Zorzal" href="/zorzal" background="#ffffff" shadow={ZORZAL_WINE} info={info("Zorzal")}>
        <CloudDrift
          layers={[
            { src: "/case-studies/cloud-1.svg", heightPct: 94.6, aspect: 2.452, duration: 26 },
            { src: "/case-studies/cloud-2.svg", heightPct: 85.2, aspect: 1.487, duration: 40 },
          ]}
        />
        {/* Percentages of the Framer frame: the landscape overhangs 60px either
            side of 1120 and sits 195px below a 560 tall box, clipped by it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/case-studies/zorzal-landscape.svg"
          alt=""
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "-5.36%",
            right: "-5.36%",
            bottom: "-34.8%",
            width: "110.72%",
            // Tailwind's preflight sets img { max-width: 100% }, which was
            // clamping the 110.72% back to the container width. The art then
            // sat 37px short of the right edge, which read as white space.
            maxWidth: "none",
            height: "75.5%",
            // Nudged right; the overhang is deliberately uneven.
            transform: "translateX(22px)",
            zIndex: 10,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/case-studies/zorzal-typography.svg"
          alt="Reserva Zorzal"
          style={{
            position: "absolute",
            top: "9.1%",
            left: "53%",
            transform: "translateX(-50%)",
            width: "32.9%",
            zIndex: 20,
          }}
        />
      </Thumb>

      <Thumb fill={fill} label="Mint Magazine" href="/mint" shadow={MINT_RED} info={info("Mint Magazine")}>
        <MintSlideshow sizes={sizes} />
      </Thumb>

      <Thumb fill={fill} label="Mark of the Witch" href="/mark-of-the-witch" shadow={MOTW_RED} info={info("Mark of the Witch")}>
        <MotwScene maxWidth={maxWidth} />
      </Thumb>

      <Thumb fill={fill} label="Pond Mage" href="/pond-mage" shadow={POND_MAGE_PURPLE} info={info("Pond Mage")}>
        {/* The case study's own scene, title scribble and roses included,
            cropped the way the old still was: the render's full width, from
            80px down, so its title lands where the still had it. */}
        <div style={{ position: "absolute", left: 0, width: "100%", top: `${(-80 / 960) * 100}%`, aspectRatio: "16 / 9" }}>
          <PondScene />
        </div>
      </Thumb>


    </>
  );
}

function Thumb({
  label,
  fill = false,
  href = WIP,
  background,
  shadow,
  info,
  children,
}: {
  label: string;
  /** Fill the cell it is in, rather than the homepage's column. */
  fill?: boolean;
  /** The Work page's line about the project, under the thumbnail. */
  info?: Info;
  /**
   * null means "not a link". It cannot be undefined: a default parameter only
   * applies to undefined, so `href={undefined}` silently falls back to WIP and
   * wraps the box in an anchor — which nested the corner chip's anchor inside
   * it and broke hydration.
   */
  href?: string | null;
  background?: string;
  /** Overrides the default black shadow. */
  shadow?: { rgb: string; alpha: number };
  children?: ReactNode;
}) {
  const frame = (
    <div
      className="thumb-shadow"
      style={{
        ...(shadow
          ? ({
              "--thumb-shadow-rgb": shadow.rgb,
              "--thumb-shadow-alpha": String(shadow.alpha),
            } as React.CSSProperties)
          : null),
        position: "relative",
        width: "100%",
        aspectRatio: "2 / 1",
        borderRadius: RADIUS,
        overflow: "hidden",
        background,
        // Contains the absolutely positioned art and clips it to the radius.
        isolation: "isolate",
      }}
    >
      {children}
    </div>
  );

  return (
    <motion.div
      style={{ width: "100%", maxWidth: fill ? "none" : MAX_WIDTH }}
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      // once: the animation is a greeting, not a state. Replaying it on every
      // pass makes the page feel like it is reintroducing itself.
      viewport={{ once: true, amount: 0.2 }}
      // A fade and a slight grow, eased out, with no overshoot.
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {href ? (
        <Link href={href} aria-label={label} style={{ display: "block" }}>
          {frame}
        </Link>
      ) : (
        <div role="img" aria-label={label}>
          {frame}
        </div>
      )}
      {info ? <Details label={label} info={info} /> : null}
    </motion.div>
  );
}

function Details({ label, info }: { label: string; info: Info }) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: "6px 24px",
        padding: "18px 6px 0",
        opacity: info.filler ? 0.55 : 1,
      }}
    >
      <div>
        <div className="display" style={{ fontSize: "clamp(18px, 2vw, 22px)", color: "#111" }}>
          {label}
        </div>
        <div style={{ fontSize: 14, color: "#555", marginTop: 4 }}>
          {info.role} · {info.year}
        </div>
      </div>
      <p style={{ margin: 0, flex: "1 1 320px", maxWidth: 520, fontSize: 15, lineHeight: 1.5, color: "#333" }}>
        {info.filler ? (
          <span style={{ fontWeight: 600, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: "#c2410c", marginRight: 8 }}>
            filler
          </span>
        ) : null}
        {info.blurb}
      </p>
    </div>
  );
}

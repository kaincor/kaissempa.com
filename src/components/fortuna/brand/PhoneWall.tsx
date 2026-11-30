"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { Screen } from "../screens/kit";
import { Applicants, VideoPlayer } from "../screens/employer";
import { MyApplications } from "../screens/jobseeker";
import PhoneMockup from "../swipe/PhoneMockup";
import SwipeDemo from "../swipe/SwipeDemo";

/**
 * Eight phones in four staggered columns, run off the top and bottom of the
 * frame: the app all at once, for a first look.
 *
 * The layout is laid out in a 2000 x 1125 frame and placed in percentages of
 * it, so it scales as one piece with the width of the page. On a phone the
 * frame is drawn wider than the screen and centred, so the middle two
 * columns are what's seen, at a size that can be read.
 *
 *   1  The employer's applicants, fit badges and all (cut off at the top).
 *   2  The job seeker's applications, under the employer's applicants: the
 *      two sides of one application.
 *   3  The video resume playing, seen from the bottom (cut off at the top).
 *   4  The job seeker's home screen, a card swiped and the next one up.
 *   5  The one phone seen whole: Get hired from your couch, its words
 *      rising in as the wall arrives and the orange rule drawn under them.
 *   6  The phone's home screen, just its top: the Fortuna icon in the row.
 *   7  The three onboarding screens, the Next button pressed and the top of
 *      the screen sliding on to the next, on a slow loop.
 *   8  The splash.
 *
 * The screens exported from the Fortuna file are 2x WebPs, served as they
 * are: each phone is drawn at the app's size and scaled down as one piece,
 * so the browser can't tell how big an image ends up and would otherwise
 * pick one too small for it.
 */

const FRAME = { w: 2000, h: 1125 };
/** The phone's width in the frame, and its height from the mockup's shape. */
const PW = 405;
const PH = (PW * 838) / 415;
const COLS = [75, 557, 1037, 1517];
const GAP = 72;

type Slot = { col: number; top: number; screen: ReactNode };

export default function PhoneWall() {
  const reduced = useReducedMotion();
  // The wall is watched as a whole, so a phone that only shows a sliver
  // still arrives with the others.
  const wall = useRef<HTMLElement>(null);
  const seen = useInView(wall, { once: true, amount: 0.2 });
  const slots: Slot[] = [
    {
      col: 0,
      top: -173,
      screen: (
        <>
          <Applicants />
          <HomeBar />
        </>
      ),
    },
    { col: 0, top: -173 + PH + GAP, screen: <MyApplications /> },
    { col: 1, top: -448, screen: <VideoPlayer /> },
    { col: 1, top: -448 + PH + GAP, screen: null },
    { col: 2, top: 58, screen: <Couch on={seen || !!reduced} still={!!reduced} /> },
    { col: 2, top: 58 + PH + GAP, screen: <HomeScreen /> },
    {
      col: 3,
      top: -270,
      screen: (
        <>
          <Onboarding moving={!reduced} />
          <HomeBar />
        </>
      ),
    },
    { col: 3, top: -270 + PH + GAP, screen: <Still src="/fortuna/wall/splash.webp" /> },
  ];

  return (
    <figure
      ref={wall}
      className="f-phone-wall"
      role="img"
      aria-label="Eight Fortuna phones in four staggered columns: the employer's applicants with their fit badges, the job seeker's applications, a video resume playing, the job seeker's home screen with a card being swiped, Get hired from your couch, a phone's home screen with the Fortuna icon, the onboarding screens swiping through, and the green splash."
      style={{ width: "100vw", marginLeft: "calc(50% - 50vw)", marginTop: 0, marginBottom: "clamp(28px, 5vw, 56px)", position: "relative", overflow: "hidden" }}
    >
      <div className="f-phone-wall-stage" aria-hidden="true">
        {slots.map((s, i) => (
          <motion.div
            key={i}
            style={{
              position: "absolute",
              left: `${(COLS[s.col] / FRAME.w) * 100}%`,
              top: `${(s.top / FRAME.h) * 100}%`,
              width: `${(PW / FRAME.w) * 100}%`,
            }}
            initial={reduced ? false : { opacity: 0, y: 40 }}
            animate={seen || reduced ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: s.col * 0.08 + (i % 2) * 0.05 }}
          >
            {s.screen === null ? (
              <SwipeDemo demo="wall" bare />
            ) : (
              <PhoneMockup width="100%" shadow={false}>
                {s.screen}
              </PhoneMockup>
            )}
          </motion.div>
        ))}
      </div>
    </figure>
  );
}

/** A screen exported from the Fortuna file, filling the phone's screen. */
function Still({ src }: { src: string }) {
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Image src={src} alt="" fill unoptimized style={{ objectFit: "cover", objectPosition: "top" }} />
    </div>
  );
}

/**
 * The onboarding, as it's used: the Next button is pressed, and the top of
 * the screen, everything above the shadowed line over the button, slides
 * off to the left as the next page comes in. The line and the button stay
 * where they are; the dots under the picture and the button's label change
 * with the page, "Next", "Next", then "I'm ready!", which goes back round to
 * the first.
 *
 * Cut from the three exported screens, in the app's units: the top 650
 * slides; 650 to 735 (the dots and the line) and 735 down (the button) are
 * the current page's own, swapped as the slide passes. Everything sits 11
 * units higher than in the file, so the home indicator has room under the
 * button. The strip ends on a copy of the first page, so the jump back to
 * the start lands on the same picture. Timed in CSS: see f-onboard-* in the
 * theme.
 */
const SLIDE_H = 650;
const BUTTON_Y = 735;
const LIFT = 11;

function Onboarding({ moving }: { moving: boolean }) {
  const page = (n: number, top: number, height: number, key?: string | number) => (
    <div key={key} style={{ position: "absolute", left: 0, top, width: 375, height, overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/fortuna/wall/onboard-${n}.webp`} alt="" width={375} height={812} style={{ position: "absolute", left: 0, top: -top, width: 375, height: 812 }} />
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, top: -LIFT, width: 375, height: 812, background: "#fff" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 375, height: SLIDE_H, overflow: "hidden" }}>
        <div className={moving ? "f-onboard-strip" : undefined} style={{ position: "absolute", left: 0, top: 0, width: 375 * 4, height: SLIDE_H, display: "flex" }}>
          {[1, 2, 3, 1].map((n, i) => (
            <div key={i} style={{ position: "relative", width: 375, height: SLIDE_H, flex: "none" }}>
              {page(n, 0, SLIDE_H)}
            </div>
          ))}
        </div>
      </div>
      {[1, 2, 3].map((n) => (
        <div key={n} className={moving ? `f-onboard-page-${n}` : undefined} style={{ opacity: n === 1 ? 1 : 0 }}>
          {page(n, SLIDE_H, BUTTON_Y - SLIDE_H)}
        </div>
      ))}
      <div className={moving ? "f-onboard-press" : undefined} style={{ position: "absolute", left: 0, top: BUTTON_Y, width: 375, height: 812 - BUTTON_Y, transformOrigin: "187.5px 27px" }}>
        {[1, 2, 3].map((n) => (
          <div key={n} className={moving ? `f-onboard-page-${n}` : undefined} style={{ position: "absolute", inset: 0, opacity: n === 1 ? 1 : 0 }}>
            <div style={{ position: "absolute", left: 0, top: -BUTTON_Y, width: 375, height: 812 }}>{page(n, BUTTON_Y, 812 - BUTTON_Y)}</div>
          </div>
        ))}
      </div>
      {/* The touch on the button, as a screen recording shows it. */}
      <div
        className={moving ? "f-onboard-touch" : undefined}
        style={{
          position: "absolute",
          left: 187.5 - 24,
          top: 762 - 24,
          width: 48,
          height: 48,
          borderRadius: "50%",
          background: "rgba(60, 60, 60, 0.28)",
          border: "2px solid rgba(255, 255, 255, 0.65)",
          opacity: 0,
        }}
      />
    </div>
  );
}

/** The home indicator: the line along the bottom of the screen. */
function HomeBar() {
  return <div style={{ position: "absolute", left: (375 - 134) / 2, top: 801 - 8 - 5, width: 134, height: 5, borderRadius: 3, background: "#111", zIndex: 6 }} />;
}

/**
 * Get hired from your couch, rebuilt from Frame 774's own layers rather than
 * exported, so its words can arrive one at a time: in the file's 832 units
 * and scaled to the screen. The cream, the heading in the display serif with
 * "your couch" in green, the orange rule under it, the green hill, and the
 * character on it. Nothing else: the frame's background carried stray dots
 * and rings that aren't part of the design.
 *
 * As the wall arrives the words rise in one after another, the rule draws
 * itself in under "your couch", and the character settles onto the hill.
 */
const COUCH_K = 375 / 832;
const COUCH_LINES: { words: string[]; color: string }[] = [
  { words: ["Get"], color: "#32443E" },
  { words: ["hired", "from"], color: "#32443E" },
  { words: ["your", "couch"], color: "#69BD45" },
];

function Couch({ on, still }: { on: boolean; still: boolean }) {
  const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
  const START = 0.55;
  let w = 0;
  const word = (text: string) => {
    const at = START + w++ * 0.13;
    return (
      <span
        key={text}
        style={{
          display: "inline-block",
          margin: "0 0.12em",
          opacity: on ? 1 : 0,
          transform: on ? "none" : "translateY(0.45em)",
          transition: still ? "none" : `opacity 0.5s ease ${at}s, transform 0.8s ${ease} ${at}s`,
        }}
      >
        {text}
      </span>
    );
  };
  const ruleAt = START + 5 * 0.13 + 0.25;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 832, height: 1777, transform: `scale(${COUCH_K})`, transformOrigin: "0 0", background: "#FFFDF8", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 166,
          textAlign: "center",
          fontFamily: "var(--f-display)",
          fontWeight: 600,
          fontSize: 135,
          lineHeight: "162px",
          letterSpacing: "-0.01em",
        }}
      >
        {COUCH_LINES.map((l) => (
          <div key={l.words.join(" ")} style={{ color: l.color, whiteSpace: "nowrap" }}>
            {l.words.map(word)}
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 74,
          top: 721 - 4.5,
          width: 684,
          height: 9,
          background: "#F58120",
          transformOrigin: "0 50%",
          transform: on ? "scaleX(1)" : "scaleX(0)",
          transition: still ? "none" : `transform 0.9s ${ease} ${ruleAt}s`,
        }}
      />
      <div style={{ position: "absolute", left: -423, top: 1234, width: 1700, height: 1700, borderRadius: "50%", background: "#69BD45" }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/fortuna/wall/couch-character.webp"
        alt=""
        width={537}
        height={626}
        style={{
          position: "absolute",
          left: 147,
          top: 843,
          width: 537,
          height: 626,
          opacity: on ? 1 : 0,
          transform: on ? "none" : "translateY(40px)",
          transition: still ? "none" : `opacity 0.6s ease ${START + 0.2}s, transform 1s ${ease} ${START + 0.2}s`,
        }}
      />
    </div>
  );
}

/** The f. from the app icon, in the icon's own 375 units. */
const ICON_F =
  "M4.05649 296.484V275.799L22.5135 271.744L23.122 211.311V129.382H0V102.614L24.5418 99.5717C29.2067 66.3135 39.7536 47.2509 55.9796 30.8246C77.0733 9.7341 106.686 0 132.242 0C156.175 0 179.297 7.70616 184.57 32.0414C184.57 49.4817 173.212 62.4605 153.741 62.4605C138.732 62.4605 126.157 52.3208 114.393 26.7688L113.582 24.9436C101.412 40.1532 98.1671 60.4325 99.1812 98.9633H137.515V129.382H100.195V211.311L100.804 268.702L129.808 275.799V296.484H21.905H4.05649Z";
const ICON_DOT =
  "M163.77 264.28C163.77 242.375 181.252 224.121 203.614 224.121C225.975 224.121 243.457 242.375 243.457 264.28C243.457 285.78 225.975 303.223 203.614 303.223C181.252 303.223 163.77 285.78 163.77 264.28Z";

/**
 * The phone's own home screen, of which only the top shows: the time, the
 * signal, wifi and battery, and the first row of apps with Fortuna first and
 * the rest left as grey placeholders.
 */
function HomeScreen() {
  const ICON = 62;
  const xs = [26, 113, 200, 287];
  return (
    <Screen bg="linear-gradient(180deg, #e9efe2 0%, #dfe9d6 45%, #cfe2c3 100%)">
      {xs.map((x, i) => (
        <div key={x} style={{ position: "absolute", left: x, top: 66, width: ICON, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {i === 0 ? (
            <svg width={ICON} height={ICON} viewBox="0 0 375 375" style={{ display: "block", borderRadius: ICON * 0.225 }} aria-hidden="true">
              <rect width="375" height="375" fill="#69BD45" />
              <g transform="translate(66 36)">
                <path d={ICON_F} fill="#fff" />
                <path d={ICON_DOT} fill="#F58120" />
              </g>
            </svg>
          ) : (
            <div style={{ width: ICON, height: ICON, borderRadius: ICON * 0.225, background: "rgba(120, 128, 118, 0.28)" }} />
          )}
          {i === 0 ? (
            <div style={{ marginTop: 6, fontFamily: "-apple-system, BlinkMacSystemFont, var(--f-body)", fontSize: 11.5, fontWeight: 500, letterSpacing: "0.01em", color: "#2b2f2a" }}>Fortuna</div>
          ) : (
            <div style={{ marginTop: 10, width: [0, 40, 34, 44][i], height: 7, borderRadius: 4, background: "rgba(120, 128, 118, 0.24)" }} />
          )}
        </div>
      ))}
    </Screen>
  );
}

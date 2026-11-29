import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { mobileThemeColor } from "@/lib/theme-color";
import { publishedSections } from "@/content/fortuna";
import FortunaCaseStudy from "@/components/fortuna/CaseStudy";

/** The page's cream. Phones only; see lib/theme-color. */
export const viewport: Viewport = { themeColor: mobileThemeColor("#f7f5f0") };

export const metadata: Metadata = {
  title: "Fortuna — A Tale of Two Users",
  description:
    "A case study in making job seeking feel less like work. Kai Ssempa on designing Fortuna, a swipe-to-work app launched in Miami in 2022.",
};

/**
 * The case study's own faces, asked for as the page starts loading rather
 * than once its stylesheet has been read, so they're in hand by the time the
 * text is drawn and nothing appears in a stand-in face first.
 */
const FONTS = [
  "/fonts/TiemposHeadline-Semibold.woff2",
  "/fonts/AktivGrotesk-Regular.woff2",
  "/fonts/AktivGrotesk-Medium.woff2",
  "/fonts/AktivGrotesk-Bold.woff2",
];

/** The live cut: everything written so far, without the notes to self. */
export default function FortunaPage() {
  for (const href of FONTS) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return <FortunaCaseStudy sections={publishedSections()} />;
}

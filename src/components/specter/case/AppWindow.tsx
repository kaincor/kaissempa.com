import type { ReactNode } from "react";
import { Mark } from "@/components/specter/shell/Mark";
import { LIVE } from "@/content/specter";

/**
 * One of Specter's screens, live, framed as the app: the sidebar with the
 * mark and the five screens, the one on show lit, and the screen itself
 * beside it. The sidebar's links open the live site. On a phone the sidebar
 * folds away and the screen has the window to itself, as it does in the app.
 *
 * `still` makes it a picture of the app instead: nothing in it links or
 * answers the pointer, and scrolling passes straight through to the page.
 */
const NAV = [
  { label: "How it works", path: "/how-it-works" },
  { label: "Upload", path: "/" },
  { label: "Run status", path: "/runs" },
  { label: "View runs", path: "/results" },
  { label: "Practice", path: "/practice" },
] as const;

export default function AppWindow({
  active,
  height,
  still = false,
  flush = false,
  children,
}: {
  active: (typeof NAV)[number]["label"];
  /** The window's height; the screen scrolls inside it where it needs to. */
  height: string;
  still?: boolean;
  /** Fills a window of its own (the laptop's): no frame or rounding. */
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className="sp-window"
      style={{
        height,
        display: "flex",
        overflow: "hidden",
        borderRadius: flush ? 0 : 20,
        border: flush ? "none" : "1px solid #262626",
        background: "#121212",
        pointerEvents: still ? "none" : undefined,
        userSelect: still ? "none" : undefined,
      }}
      inert={still || undefined}
    >
      <nav className="sp-window-nav" aria-label="Specter's screens">
        <Link still={still} href={LIVE} className="flex items-center gap-2 px-2 pt-1 pb-5 text-[15px] font-semibold">
          <Mark size={15} blinkDelay={-1.2} />
          Specter
        </Link>
        <ul className="flex flex-col gap-0.5">
          {NAV.map((n) => (
            <li key={n.label}>
              <Link
                still={still}
                href={LIVE + n.path}
                className={`block rounded-lg px-2 py-1.5 text-[13px] transition-colors ${
                  n.label === active ? "bg-[#2a2a2a] font-medium text-[#f5f5f5]" : "text-[#8f8f8f] hover:bg-[#222222] hover:text-[#f5f5f5]"
                }`}
              >
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div style={{ position: "relative", flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>{children}</div>
    </div>
  );
}

/** A link to the live site, or, in a still window, the same text unlinked. */
function Link({ still, href, className, children }: { still: boolean; href: string; className: string; children: ReactNode }) {
  if (still) return <span className={`block ${className}`}>{children}</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  );
}

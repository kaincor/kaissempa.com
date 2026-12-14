import type { ReactNode } from "react";
import { Mark } from "@/components/specter/shell/Mark";
import { LIVE } from "@/content/specter";

/**
 * One of Specter's screens, live, framed as the app: the sidebar with the
 * mark and the five screens, the one on show lit, and the screen itself
 * beside it. The sidebar's links open the live site. On a phone the sidebar
 * folds away and the screen has the window to itself, as it does in the app.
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
  children,
}: {
  active: (typeof NAV)[number]["label"];
  /** The window's height; the screen scrolls inside it where it needs to. */
  height: string;
  children: ReactNode;
}) {
  return (
    <div
      className="sp-window"
      style={{
        height,
        display: "flex",
        overflow: "hidden",
        borderRadius: 20,
        border: "1px solid #262626",
        background: "#121212",
      }}
    >
      <nav className="sp-window-nav" aria-label="Specter's screens">
        <a href={LIVE} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-2 pt-1 pb-5 text-[15px] font-semibold">
          <Mark size={15} blinkDelay={-1.2} />
          Specter
        </a>
        <ul className="flex flex-col gap-0.5">
          {NAV.map((n) => (
            <li key={n.label}>
              <a
                href={LIVE + n.path}
                target="_blank"
                rel="noreferrer"
                className={`block rounded-lg px-2 py-1.5 text-[13px] transition-colors ${
                  n.label === active ? "bg-[#2a2a2a] font-medium text-[#f5f5f5]" : "text-[#8f8f8f] hover:bg-[#222222] hover:text-[#f5f5f5]"
                }`}
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div style={{ position: "relative", flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>{children}</div>
    </div>
  );
}

import type { CSSProperties } from "react";

/**
 * The hackathon's two hosts as they set their own names, inline in a
 * sentence: each wordmark in its brand's lettering with its logo just after,
 * all in the sentence's own colour and sized to its capitals.
 *
 * Sizes are in em, against a body face with capitals about 0.7em tall.
 */
const CAP = 0.7;

/** A logo as a mask filled with the text colour, its height a little over the capitals. */
function Logo({ src, aspect, style }: { src: string; aspect: number; style?: CSSProperties }) {
  const h = CAP * 1.18;
  return (
    <span
      aria-hidden
      style={{
        display: "inline-block",
        width: `${h * aspect}em`,
        height: `${h}em`,
        marginLeft: "0.22em",
        verticalAlign: "-0.06em",
        background: "currentColor",
        mask: `url(${src}) center / contain no-repeat`,
        WebkitMask: `url(${src}) center / contain no-repeat`,
        ...style,
      }}
    />
  );
}

/** Pear: their serif wordmark, then the pear. */
export function Pear() {
  return (
    <span style={{ whiteSpace: "nowrap" }}>
      <span style={{ fontFamily: "var(--font-serif), serif", fontWeight: 650, fontSize: "1.06em", letterSpacing: "-0.015em" }}>Pear</span>
      <Logo src="/specter/mark-pear.png" aspect={92 / 160} />
    </span>
  );
}

/** OpenAI: their wordmark, then the blossom. */
export function OpenAI() {
  // The wordmark's own drawing: capitals from y 1.25 to the baseline at 60.75,
  // the p's tail down to 78, in a 292 by 78 box.
  const unit = CAP / 59.5;
  return (
    <span style={{ whiteSpace: "nowrap" }}>
      <svg
        role="img"
        aria-label="OpenAI"
        viewBox="0 0 292 78"
        fill="currentColor"
        style={{ display: "inline-block", width: `${292 * unit}em`, height: `${78 * unit}em`, verticalAlign: `${-(78 - 60.75) * unit}em`, overflow: "visible" }}
      >
        <path d="M30.6.398C13.77.398 0 14.168 0 30.998s13.77 30.6 30.6 30.6 30.6-13.685 30.6-30.6S47.515.398 30.6.398m0 50.235c-10.455 0-18.87-8.585-18.87-19.635s8.415-19.635 18.87-19.635 18.87 8.585 18.87 19.635-8.415 19.635-18.87 19.635m61.54-33.235c-5.526 0-10.88 2.21-13.686 5.950v-5.1h-11.05v59.5h11.05V56.243c2.805 3.485 7.99 5.355 13.685 5.355 11.9 0 21.25-9.35 21.25-22.1s-9.35-22.1-21.25-22.1m-1.87 34.595c-6.29 0-11.9-4.93-11.9-12.495s5.61-12.495 11.9-12.495 11.899 4.93 11.899 12.495-5.61 12.495-11.9 12.495m49.133-34.595c-12.07 0-21.59 9.435-21.59 22.1s8.33 22.1 21.93 22.1c11.135 0 18.275-6.715 20.485-14.28h-10.795c-1.36 3.145-5.185 5.355-9.775 5.355-5.695 0-10.03-3.995-11.05-9.69h32.13v-4.335c0-11.56-8.075-21.25-21.335-21.25m-10.71 17.765c1.19-5.355 5.61-8.84 10.965-8.84 5.695 0 10.03 3.74 10.54 8.84zm61.454-17.765c-4.93 0-10.115 2.21-12.495 5.865v-5.015H166.6v42.5h11.05V37.883c0-6.63 3.57-10.965 9.35-10.965 5.355 0 8.245 4.08 8.245 9.775v24.055h11.05v-25.84c0-10.54-6.46-17.51-16.15-17.51M234.596 1.25l-24.055 59.5h11.815l5.1-13.005h27.37l5.1 13.005h11.985l-23.885-59.5zm-3.315 36.635 9.86-24.905 9.775 24.905zM287.636 1.25h-11.22v59.5h11.22z" />
      </svg>
      <Logo src="/specter/mark-openai.png" aspect={161 / 160} />
    </span>
  );
}

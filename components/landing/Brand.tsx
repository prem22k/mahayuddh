import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The brand mark: a school notebook (gold cover, ink spine like cloth tape, a
 * white name label with an M in Literata), for "a textbook a student owns".
 * scripts/build-icons.mjs draws the icon files in public/ from the same shapes;
 * change both together.
 */
const LETTER_PATH =
  "M0 77.35V69.34L4.59 68.51Q6.8 68.07 7.4 67.02Q8.01 65.97 8.12 63.65L11.16 13.48Q11.33 10.99 10.64 10.06Q9.94 9.12 7.68 8.78L2.98 8.07V0H32.82L49.78 44.69L50.22 44.14L68.51 0H96.52V8.07L91.33 8.78Q89.61 9.01 88.84 9.81Q88.07 10.61 88.23 13.65L91.6 63.26Q91.77 65.86 92.35 66.93Q92.93 68.01 95.25 68.45L100 69.28V77.35H64.81V69.28L70.88 68.4Q72.54 68.12 73.23 67.18Q73.92 66.24 73.7 63.76L70.72 20.06L70.5 19.61L52.04 64.86H40.77L22.43 19.56L22.21 20L19.72 63.26Q19.61 65.47 19.94 66.74Q20.28 68.01 22.98 68.45L28.4 69.28V77.35Z";

/**
 * The notebook's shapes on a 64-unit grid. Plain elements, not a component, so
 * next/og images can draw them too: there the fill attributes paint them, and in
 * the page the classes override those with the theme tokens.
 */
export const MARK_SHAPES = [
  <path key="cover" d="M10 3H50A7 7 0 0 1 57 10V54A7 7 0 0 1 50 61H10A3 3 0 0 1 7 58V6A3 3 0 0 1 10 3Z" fill="#F3B52F" className="fill-primary" />,
  <path key="spine" d="M10 3H16V61H10A3 3 0 0 1 7 58V6A3 3 0 0 1 10 3Z" fill="#1F2533" className="fill-text-primary" />,
  <rect key="label" x="21.5" y="13" width="30" height="28" rx="2" fill="#FBFAF7" className="fill-surface" />,
  <path key="letter" transform="translate(24.5 17.7) scale(0.24)" d={LETTER_PATH} fill="#1F2533" className="fill-text-primary" />,
];

/** Inside a `group/mark` link, hovering peeks the cover open (desktop, motion allowed). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden focusable="false" className={cn("shrink-0", className)}>
      {/* The first page, hidden under the closed cover. */}
      <rect x="12" y="5" width="43" height="54" rx="5" className="fill-surface stroke-hairline-strong" />
      <g className="transition-transform duration-200 ease-out [transform-origin:7px_32px] motion-safe:group-hover/mark:[transform:scaleX(0.88)_skewY(-4deg)]">
        {MARK_SHAPES}
      </g>
    </svg>
  );
}

/**
 * The mark on its own, sized for the logged-out surfaces (landing, sign in,
 * offline) and the landing footer.
 */
export function Monogram({
  size = "md",
  className,
}: {
  /** sm 20px · md 24px · lg 32px, about 1.35x the wordmark beside it */
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <LogoMark
      className={cn(
        size === "sm" && "h-5 w-5",
        size === "md" && "h-6 w-6",
        size === "lg" && "h-8 w-8",
        className
      )}
    />
  );
}

/** Mark + wordmark, linking to the public landing. */
export function Wordmark({
  href = "/welcome",
  size = "md",
  className,
  textClassName,
}: {
  href?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  textClassName?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Mahayuddh"
      className={cn(
        "group/mark inline-flex min-h-[44px] items-center",
        size === "lg" ? "gap-3" : "gap-[9px]",
        className
      )}
    >
      <Monogram size={size} />
      <span
        className={cn(
          "font-display text-lg font-[650] tracking-[-0.02em] text-text-primary",
          textClassName
        )}
      >
        Mahayuddh
      </span>
    </Link>
  );
}

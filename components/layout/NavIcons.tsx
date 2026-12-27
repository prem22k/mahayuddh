import React from "react";
import { cn } from "@/lib/utils";

/**
 * The menu's icons, drawn for this site: things from a student's desk and
 * school bag, all with one pen. Level lines climb a little to the right, the
 * way handwriting does, and one part of each thing is inked in solid.
 *
 * Inside a `group` link that part turns gold on the open page, and the thing is
 * put to use there and under a mouse: the lamp bends, the page turns. A parent
 * can set --ink to colour the solid part at rest.
 */
const ink = "fill-[var(--ink,currentColor)] group-aria-[current=page]:fill-primary";
const use =
  "motion-safe:transition-transform motion-safe:duration-[160ms] motion-safe:ease-out motion-safe:group-hover:[transform:var(--use)] motion-safe:group-aria-[current=page]:[transform:var(--use)]";

/** Where a part goes when it's put to use, and the point it turns on (24-unit grid). */
const to = (transform: string, origin = "0 0") => ({ "--use": transform, transformOrigin: origin }) as React.CSSProperties;

export interface NavIconProps {
  className?: string;
}

function Drawing({ className, children }: NavIconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className={cn("shrink-0 overflow-visible", className)}
    >
      {children}
    </svg>
  );
}

/** Your desk. The lamp bends over the book and comes on. */
export function HomeIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M2.6 18C8.8 17.6 15 17.5 21.4 17.3M5.2 18 4.8 21.5M18.9 17.5 19.4 21.3M6.8 17.7 4.3 11 8 6.2M13.9 14.8 19.2 14.5" />
      <path d="M7.4 5.1C7.8 4 9 3 10.2 2.8L16.6 6.3C14.6 8.4 12.3 10.3 9.8 11.9Z" className={cn(ink, use)} style={to("rotate(9deg)", "8px 6.2px")} />
    </Drawing>
  );
}

/** The textbook, a page turning. */
export function LearnIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M12 7.4C9.6 5.6 6.2 5 2.8 5.6L2.6 18.5C6.1 17.9 9.5 18.4 12 20.4 14.5 18.4 17.9 17.8 21.4 18.1L21.2 5.9M5.8 9.4C6.8 9.3 7.8 9.5 8.7 9.9M5.7 13C6.7 12.9 7.7 13.1 8.6 13.5" />
      <path d="M12 7.4C13 4.8 14.9 3 17.8 2.4L18 14.8C15.3 15.4 13.2 17.4 12 20.4Z" className={cn(ink, use)} style={to("scaleX(0.86) skewY(-5deg)", "12px 20.4px")} />
    </Drawing>
  );
}

/** A half-done sum: the equals sign is down, the answer comes next. */
export function PracticeIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M2.4 15.7 6.1 15.5M2.5 19.3 5.8 19.1" />
      <g className={use} style={to("translate(1.2px, -0.2px)")}>
        <path d="M14.6 7.5 9.9 13.6 8.8 20.2 14.5 17 19.2 10.9M10.1 13.8C11.8 14 13.7 15.4 14.3 16.8" />
        <path d="M14.6 7.5 17 4.4C18 3.2 19.5 3 20.7 3.9 22 4.9 22.2 6.5 21.4 7.7L19.2 10.9Z" className={ink} />
      </g>
    </Drawing>
  );
}

/** The button file everyone carries to a placement drive, resume sticking out. */
export function CompaniesIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M6.3 8.1 5.8 3.1 15.6 2.3 16.2 7.7M9 5.8 12.9 5.5" className={use} style={to("scaleY(1.14)", "11px 8px")} />
      <path d="M3 8.4C9 8 15 7.9 20.9 7.9L21.3 20.1C15.3 20.3 9.3 20.6 3.2 20.8ZM3.2 8.6 6.3 14.2 18.2 13.8 20.7 8.1" />
      <circle cx="12.2" cy="14" r="2.5" className={ink} />
    </Drawing>
  );
}

/** The wristwatch you take off and keep on the desk in an exam. For /contests, not in the menu yet. */
export function ContestsIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M8.2 6.1 9 2.4 14.6 2.3 15.4 5.9M8.2 17.9 9 21.6 14.6 21.7 15.4 18M20.4 11 20.4 12.9M11.9 4.9C16 4.9 18.9 8 18.8 12 18.7 16 15.7 19 11.7 18.9 7.7 18.8 4.7 15.8 4.8 11.8 4.9 7.9 7.9 4.9 11.9 4.9Z" />
      <path d="M11.8 7.9V12.2L15.7 14.3C17 11.2 15.2 8 11.8 7.9Z" className={cn(ink, use)} style={to("rotate(60deg)", "11.8px 12.2px")} />
    </Drawing>
  );
}

/** Friends on one bench, seen from behind. You're the one in the middle. */
export function SquadIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M2.6 14.9C8.8 14.6 15 14.5 21.3 14.4L21.4 17.9C15.2 18 9 18.2 2.7 18.4ZM5 18.5 4.8 21.6M19 18.1 19.3 21.4M3.2 14.8C3.2 12.1 4.5 10.9 6.3 10.9 7.8 10.9 8.9 11.8 9.2 13.6M9.2 14.6C9 11.3 10.3 9.8 12.1 9.8 13.9 9.8 15.1 11.3 15 14.4M15.1 13.3C15.4 11.5 16.4 10.6 17.9 10.6 19.7 10.6 20.9 11.8 20.9 14.3" />
      <circle cx="6.2" cy="6.8" r="1.9" />
      <circle cx="18" cy="6.5" r="1.9" />
      <circle cx="12" cy="4.7" r="2.5" className={cn(ink, use)} style={to("translateY(-0.9px)")} />
    </Drawing>
  );
}

/** The class notice board, too full to hold its newest notice, which swings on its pin. */
export function FeedIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M5.7 6.9 12 2.4 18.5 6.7M5.7 19.9 3 20 3 7.1C9 6.8 15 6.6 21 6.6L21.2 19.4 13.4 19.7M14.9 10.6 17.9 10.4M15 13.6 17.9 13.4M15 16.5 16.6 16.4" />
      <path d="M5.9 10.4 11.1 9.4 13.1 20.7 7.8 21.7Z" className={cn(ink, use)} style={to("rotate(-7deg)", "8.9px 12.5px")} />
      <path d="M8.9 12.5V12.6" />
    </Drawing>
  );
}

/** A pen fight, the desk game every classroom has played. */
export function ChallengesIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M8.2 10.9 4.4 6.9C3.9 6.3 4.1 5.6 5 4.7 5.9 3.8 6.7 3.6 7.3 4.1L11.1 8.1M4.9 4.5 3.6 3.2M13.1 15.9 15.5 18.4 18.7 19.4 19.3 18.8 18.4 15.6 16 13.1M19.2 19.3 20.5 20.7" />
      <g className={use} style={to("rotate(-8deg)", "12px 12.1px")}>
        <path d="M13.4 13.5 8.5 18.5 5.3 19.4 4.7 18.8 5.6 15.6 10.6 10.7M4.8 19.3 3.4 20.7M19.4 4.7 20.6 3.5" />
        <path d="M10.6 10.7 16.9 4.3C17.5 3.8 18.3 4 19.2 4.9 20.1 5.8 20.3 6.6 19.8 7.2L13.4 13.5Z" className={ink} />
      </g>
    </Drawing>
  );
}

/** The class result sheet, a sticky flag on your row. It climbs. */
export function LeaderboardIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M3 2.9C7.6 2.7 12.3 2.5 16.9 2.5L17.3 21.1C12.6 21.4 7.9 21.5 3.2 21.6ZM6.5 7.1 13.4 6.9M6.6 10.9 12 10.8M6.7 14.7 11.6 14.6M6.8 18.2 9.4 18.1" />
      <path d="M11.6 10.9 14.5 8.5 21.6 8.2 21.7 13 14.7 13.3Z" className={cn(ink, use)} style={to("translateY(-3.8px)")} />
    </Drawing>
  );
}

/** Your college ID card, swinging on its strap. */
export function ProfileIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <g className={use} style={to("rotate(-5deg)", "12px 2px")}>
        <path d="M9.6 6.2 7.3 6.3C6.2 6.3 5.6 6.9 5.6 8L5.7 20.3C5.7 21.3 6.2 21.8 7.2 21.8L17 21.5C18.1 21.5 18.6 21 18.6 20L18.3 7.7C18.3 6.6 17.8 6.1 16.7 6.1L14.4 6.1M8 21.6C8.2 18.7 9.7 17.5 12.1 17.4 14.5 17.4 16 18.6 16.3 21.3" />
        <circle cx="12" cy="13.1" r="2.2" />
        <path d="M10 1.9 14 1.8 14.1 8 10.1 8.1Z" className={ink} />
      </g>
    </Drawing>
  );
}

/** The gold notebook of the mark (components/landing/Brand.tsx), so here it's the cover that turns gold. It opens the way the mark does. */
export function NotebookIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <g className={use} style={to("scaleX(0.9) skewY(-4deg)", "4.4px 12px")}>
        <path d="M8 2.7 17.4 2.5C18.9 2.5 19.6 3.3 19.6 4.7L19.8 19.1C19.8 20.6 19 21.3 17.6 21.3L8.2 21.5Z" className="group-aria-[current=page]:fill-primary" />
        <path d="M8 2.7 6.2 2.7C5.1 2.7 4.4 3.3 4.4 4.5L4.6 19.8C4.6 20.9 5.3 21.5 6.4 21.5L8.2 21.5Z" className="fill-current" />
        <path d="M11.4 6.8 16.6 6.6 16.7 10.9 11.4 11.1Z" className="group-aria-[current=page]:fill-surface" />
      </g>
    </Drawing>
  );
}

/** A cassette, all the tape wound back to one side. */
export function RewindIcon(props: NavIconProps) {
  return (
    <Drawing {...props}>
      <path d="M3.2 6.6 19 4.3C20 4.1 20.6 4.6 20.7 5.5L22.2 15.7C22.3 16.6 21.9 17.3 20.9 17.4L5 19.7C4 19.9 3.4 19.4 3.3 18.5L1.8 8.3C1.7 7.4 2.1 6.7 3.2 6.6ZM8.5 19 9.6 16.1 15.5 15.1 17.4 17.7" />
      <circle cx="15.8" cy="10.1" r="1.4" />
      <circle cx="8.2" cy="11.2" r="2.8" className={cn(ink, use)} style={to("scale(1.16)", "8.2px 11.2px")} />
    </Drawing>
  );
}

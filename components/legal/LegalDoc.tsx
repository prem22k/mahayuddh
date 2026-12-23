import Link from "next/link";
import { ArtifactFrame } from "@/components/recap/ArtifactChrome";
import { LEGAL } from "@/lib/legal";

export interface LegalSection {
  id: string;
  heading: string;
  body: React.ReactNode;
}

/**
 * A legal document in the reading column. Signed out, ArtifactFrame brings the
 * brand bar and gutters (these pages are public); signed in, the app shell does.
 */
export function LegalDoc({
  title,
  intro,
  sections,
  path,
  other,
}: {
  title: string;
  intro: React.ReactNode;
  sections: LegalSection[];
  /** This page's path, for the sign-in link's ?next=. */
  path: "/privacy" | "/terms";
  /** The companion document. */
  other: { href: "/privacy" | "/terms"; label: string };
}) {
  return (
    <ArtifactFrame crumb={title} signInHref={`/login?next=${encodeURIComponent(path)}`} className="max-w-reading">
      <article className="mb-8 rounded-lg border border-hairline-strong bg-surface shadow-lifted">
        <header className="px-4 py-6 sm:px-8 md:py-8">
          <h1 className="font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-text-primary md:text-[34px] md:leading-[40px]">
            {title}
          </h1>
          <p className="mt-1 text-sm text-text-tertiary tnum">Last updated {LEGAL.effectiveDate}</p>
          <div className="mt-4 font-display text-base leading-[26px] text-text-primary">{intro}</div>
        </header>

        <nav aria-label="On this page" className="border-t border-hairline-strong bg-surface-raised px-4 py-2 sm:px-8">
          <ol className="divide-y divide-hairline">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex min-h-[44px] items-center gap-3 py-2 text-[15px] leading-6 text-text-primary underline-offset-[3px] hover:underline">
                  <span className="w-6 shrink-0 text-text-tertiary tnum">{i + 1}.</span>
                  {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-24 border-t border-hairline-strong px-4 py-6 sm:px-8">
            <h2 id={`${s.id}-h`} className="type-title text-text-primary">
              <span className="mr-2 text-text-tertiary tnum">{i + 1}.</span>
              {s.heading}
            </h2>
            <div className="mt-3 flex flex-col gap-3 break-words font-display text-base leading-[26px] text-text-primary [&_a]:text-pattern [&_a]:underline [&_a]:underline-offset-[3px] [&_li]:pl-1 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
              {s.body}
            </div>
          </section>
        ))}

        <footer className="flex flex-wrap items-center justify-between gap-x-6 border-t border-hairline-strong px-4 py-3 text-[15px] text-text-secondary sm:px-8">
          <span>
            Questions:{" "}
            <a href={`mailto:${LEGAL.contactEmail}`} className="break-all font-semibold text-pattern underline-offset-[3px] hover:underline">
              {LEGAL.contactEmail}
            </a>
          </span>
          <Link href={other.href} className="inline-flex min-h-[44px] items-center font-semibold text-pattern underline-offset-[3px] hover:underline">
            {other.label}
          </Link>
        </footer>
      </article>
    </ArtifactFrame>
  );
}

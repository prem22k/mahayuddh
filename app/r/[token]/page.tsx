import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLACK_FROM, type CoverYear } from "@/components/cover/year";
import { ArtifactFrame } from "@/components/recap/ArtifactChrome";
import { SharedCover } from "@/components/rewind/SharedCover";
import { TrackVisit } from "@/components/ui/TrackVisit";
import { legible } from "@/lib/pictureText";
import { readRewindLink } from "@/lib/rewindLink";
import { rewindYear } from "@/lib/rewindSeason";
import { siteHost } from "@/lib/siteUrl";

type Props = { params: Promise<{ token: string }> };

const called = (y: CoverYear) => `${legible(y.name) ? `${legible(y.name)}'s` : "A friend's"} ${y.year} is called “${y.title}”`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const year = readRewindLink((await params).token);
  if (!year) return { title: "Page not found" };
  const title = called(year);
  const description = "What would yours be called?";
  return {
    title,
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** A year someone shared. Everything shown comes out of the address. */
export default async function SharedYearPage({ params }: Props) {
  const { token } = await params;
  const year = readRewindLink(token);
  if (!year) notFound();

  return (
    <ArtifactFrame signInHref={`/login?next=/r/${token}`} className="max-w-[960px]">
      <Suspense fallback={null}>
        <TrackVisit artifact="rewind" />
      </Suspense>
      <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-center md:gap-10">
        <SharedCover year={year} host={siteHost()} className="w-full max-w-[300px] shrink-0 md:w-[46%] md:max-w-[440px]" />
        <div className="w-full max-w-[400px]">
          <h1 className="type-title break-words text-text-primary">{called(year)}</h1>
          <p className="mt-2 text-[17px] leading-7 text-text-secondary">Every mark round the edge is a week. The more foil, the more days of practice.{year.present >= BLACK_FROM && ` Black and gold is for ${BLACK_FROM} days or more.`}</p>
          <Link
            href="/rewind"
            className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-md bg-primary px-6 text-base font-semibold text-on-primary transition-colors hover:bg-primary-hover active:bg-primary-pressed sm:w-auto"
          >
            See what yours is called
          </Link>
          <p className="mt-3 text-[15px] leading-6 text-text-secondary">Your own {rewindYear()}, made from the days you practised.</p>
        </div>
      </div>
    </ArtifactFrame>
  );
}

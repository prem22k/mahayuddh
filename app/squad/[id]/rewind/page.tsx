import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pen } from "@/app/fonts/pen";
import { OurRewind } from "@/components/rewind/Rewind";
import { getSquadRewind } from "@/lib/data/rewind.server";
import { rewindYear } from "@/lib/rewindSeason";

export function generateMetadata(): Metadata {
  return { title: `Your squad's ${rewindYear()}` };
}

/** A squad's year, for its members only, whether or not the squad is public. */
export default async function SquadRewindPage({ params }: { params: Promise<{ id: string }> }) {
  const data = await getSquadRewind((await params).id, rewindYear());
  if (!data) notFound();
  return (
    <div className={pen.variable}>
      <OurRewind data={data} />
    </div>
  );
}

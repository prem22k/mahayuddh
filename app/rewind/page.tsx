import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { pen } from "@/app/fonts/pen";
import { MyRewind } from "@/components/rewind/Rewind";
import { getMyRewind } from "@/lib/data/rewind.server";
import { yearToken } from "@/lib/rewindLink";
import { rewindYear } from "@/lib/rewindSeason";
import { titleOf } from "@/lib/yearTitle";

export function generateMetadata(): Metadata {
  return { title: `Your ${rewindYear()}` };
}

/** Your year as a school notebook (components/rewind). */
export default async function RewindPage() {
  const data = await getMyRewind(rewindYear());
  if (!data) redirect("/login?next=/rewind");
  const title = titleOf(data);
  return (
    <div className={pen.variable}>
      <MyRewind data={data} title={title} token={title ? yearToken(data, title) : null} />
    </div>
  );
}

import { PracticeTabs } from "@/components/practice/PracticeTabs";
import { patternEntries, sqlEntries } from "@/lib/practice";

/** Practice in four parts, each with its own address, on one sheet. */
export default async function PracticeHubLayout({ children }: { children: React.ReactNode }) {
  // A few questions sit under two patterns; count each once.
  const patterns = new Set((await patternEntries()).flatMap((p) => p.patterns).flatMap((p) => p.questions.map((q) => q.slug)));
  const sql = sqlEntries().flatMap((g) => g.questions);
  return (
    <PracticeTabs patterns={patterns.size} sql={sql.length}>
      {children}
    </PracticeTabs>
  );
}

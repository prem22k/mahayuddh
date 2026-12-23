import { PracticeTabs } from "@/components/practice/PracticeTabs";
import { patternEntries, sqlEntries } from "@/lib/practice";

/** Practice in four parts, each with its own address, on one sheet. */
export default async function PracticeHubLayout({ children }: { children: React.ReactNode }) {
  const patterns = (await patternEntries()).flatMap((p) => p.patterns).flatMap((p) => p.questions);
  const sql = sqlEntries().flatMap((g) => g.questions);
  return (
    <PracticeTabs patterns={patterns.length} sql={sql.length}>
      {children}
    </PracticeTabs>
  );
}

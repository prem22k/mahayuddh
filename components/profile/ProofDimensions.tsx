import type { Dimension, TeacherStats } from "@/lib/reputation";

/**
 * "Proof of practice": the five §22 dimensions as one ruled row. Each number
 * says what it counts in its own words (no blended score, see
 * lib/reputation.ts) and keeps its definition visible.
 */
const UNIT: Record<Dimension["id"], [one: string, many: string]> = {
  solving: ["verified solve", "verified solves"],
  teaching: ["published", "published"],
  helpfulness: ["challenge or reply", "challenges + replies"],
  consistency: ["active day", "active days"],
  impact: ["fork or improvement", "forks + improvements"],
};

export function ProofDimensions({
  dimensions,
  stats,
}: {
  dimensions: Dimension[];
  stats: TeacherStats;
}) {
  const allVerified = stats.verified_solves > 0 && stats.logged_solves === stats.verified_solves;
  return (
    <section aria-labelledby="proof-of-practice" className="border-t border-hairline-strong px-4 py-5 sm:px-8">
      <h2 id="proof-of-practice" className="type-title text-text-primary">
        Proof of practice
      </h2>
      <dl className="mt-3 grid divide-y divide-hairline border-y border-hairline lg:grid-cols-5 lg:divide-x lg:divide-y-0">
        {dimensions.map((d) => (
          <div key={d.id} className="flex min-w-0 flex-col py-3 max-lg:grid max-lg:grid-cols-[3rem_1fr] max-lg:[&>*]:col-start-2 lg:px-3 lg:first:pl-0 lg:last:pr-0">
            <dt className="order-2 text-sm font-semibold leading-5 text-text-primary">
              {UNIT[d.id][d.value === 1 ? 0 : 1]}
              <span className="sr-only"> ({d.label})</span>
            </dt>
            <dd className="order-1 font-display max-lg:col-start-1! max-lg:row-span-4 max-lg:row-start-1 text-[28px] font-semibold leading-8 text-text-primary tnum">
              {d.value}
            </dd>
            {d.id === "solving" && allVerified && (
              <dd className="order-3 text-[13px] leading-[18px] text-verified">All verified</dd>
            )}
            {d.note && <dd className="order-3 text-[13px] leading-[18px] text-text-secondary">{d.note}</dd>}
            <dd className="order-4 mt-1 text-[13px] leading-[18px] text-text-secondary">{d.definition}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

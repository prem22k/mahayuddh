import Link from "next/link";
import type { Approach, Primer } from "@/types/database";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { ruled } from "@/components/ui/Paper";
import { formatDuration, titleFromSlug } from "@/lib/format";
import { copiesOf, type ProblemMeta, type SolveProof } from "./portfolio";

const section = "border-t border-hairline-strong px-4 py-5 sm:px-8";

/**
 * A person's public teaching (§21, §22): public rows only, as ruled lists.
 * Time, date and copies render only when they exist.
 */
export function PublicProfileBody({
  handle,
  approaches,
  primers,
  problems = {},
  proofs = {},
  totalApproaches,
}: {
  handle: string;
  approaches: Approach[];
  primers: Primer[];
  /** Catalog facts by problem slug. Optional: rows fall back to the slug. */
  problems?: Record<string, ProblemMeta>;
  /** The author's own solve per problem slug, as /a/[id] shows it. */
  proofs?: Record<string, SolveProof>;
  /** Total public approaches, when known, so a capped list can say so. */
  totalApproaches?: number;
}) {
  if (approaches.length === 0 && primers.length === 0) {
    return (
      <section className={section}>
        <h2 className="type-title text-text-primary">Nothing published yet</h2>
        <p className="mt-1 text-sm leading-5 text-text-secondary">
          When @{handle} shares an approach or a lesson publicly, it shows up here.
        </p>
      </section>
    );
  }

  const more = totalApproaches != null && totalApproaches > approaches.length ? totalApproaches : null;

  return (
    <>
      <section className={section}>
        <h2 className="type-title text-text-primary">Approaches</h2>
        {approaches.length === 0 ? (
          <p className="mt-1 text-sm leading-5 text-text-secondary">No public approaches yet.</p>
        ) : (
          <ul className={`mt-3 ${ruled}`}>
            {approaches.map((a) => (
              <li key={a.id}>
                <ApproachRow
                  approach={a}
                  meta={problems[a.problem_slug.toLowerCase()] ?? null}
                  proof={proofs[a.problem_slug.toLowerCase()] ?? null}
                />
              </li>
            ))}
          </ul>
        )}
        {more && (
          <p className="mt-2 text-sm leading-5 text-text-secondary">
            Showing the latest {approaches.length} of {more} public approaches.
          </p>
        )}
      </section>

      <section className={section}>
        <h2 className="type-title text-text-primary">Lessons</h2>
        {primers.length === 0 ? (
          <p className="mt-1 text-sm leading-5 text-text-secondary">No public lessons yet.</p>
        ) : (
          <ul className={`mt-3 ${ruled}`}>
            {primers.map((p) => (
              <li key={p.id}>
                <Link href={`/primers/${p.slug}`} className="group block py-3.5">
                  <span className="block break-words text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] group-hover:underline">
                    {p.title}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
                    <PatternChip label={p.pattern} />
                    {p.starter_slugs?.length > 0 && (
                      <span>
                        {p.starter_slugs.length} starter {p.starter_slugs.length === 1 ? "question" : "questions"}
                      </span>
                    )}
                  </span>
                  {p.recognize_when?.length > 0 && (
                    <span className="mt-1 line-clamp-2 text-sm leading-5 text-text-secondary">
                      {p.recognize_when[0]}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function ApproachRow({
  approach: a,
  meta,
  proof,
}: {
  approach: Approach;
  meta: ProblemMeta | null;
  proof: SolveProof | null;
}) {
  const title = meta?.title ?? titleFromSlug(a.problem_slug);
  const time = formatDuration(proof?.seconds);
  const copies = copiesOf(a);
  const published = new Date(a.created_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    // Public rows only (the page query filters visibility=public), so the
    // public projection is the honest target: the signed-in /approach/[id]
    // page would bounce a logged-out visitor.
    <Link href={`/a/${a.id}`} className="group flex flex-col gap-1 py-3.5 sm:flex-row sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <h3 className="break-words text-[15px] font-semibold leading-6 text-pattern underline-offset-[3px] group-hover:underline">
          {meta?.questionId && <span className="mr-2 font-normal text-text-secondary tnum">{meta.questionId}.</span>}
          {title}
        </h3>
        {(meta?.difficulty || a.pattern) && (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {meta?.difficulty && <DifficultyBadgeNew difficulty={meta.difficulty} />}
            {a.pattern && <PatternChip label={a.pattern} />}
          </div>
        )}
        <p className="mt-1 line-clamp-2 text-sm leading-5 text-text-secondary">{a.core_idea.trim()}</p>
      </div>
      <div className="shrink-0 text-sm leading-5 text-text-secondary tnum sm:text-right">
        {proof && (
          <p className={proof.verified ? "text-verified" : undefined}>
            {time ? `${time}, ` : ""}
            {proof.verified ? "verified" : "self-reported"}
          </p>
        )}
        <p>{published}</p>
        {copies > 0 && (
          <p>
            Copied {copies} {copies === 1 ? "time" : "times"}
          </p>
        )}
      </div>
    </Link>
  );
}

import { ArtifactFrame, VisitorCta } from "@/components/recap/ArtifactChrome";
import { Avatar } from "@/components/ui/Avatar";
import { PatternChip } from "@/components/ui/Badge";
import { ShareRow } from "@/components/ui/ShareRow";
import { PostKit } from "@/components/ui/PostKit";
import { sheetPad } from "@/components/ui/Paper";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { oftenTeaches, reputationDimensions, type TeacherStats } from "@/lib/reputation";
import type { JourneyBody } from "@/lib/journey";
import type { Approach, Primer } from "@/types/database";
import { FollowButton } from "./FollowButton";
import { OwnerNotice } from "./OwnerNotice";
import { ProofDimensions } from "./ProofDimensions";
import { PublicProfileBody } from "./PublicProfileBody";
import type { ProblemMeta, SolveProof } from "./portfolio";

/**
 * Public profile, opened by strangers from a link: one sheet with who this is,
 * five numbers in one ruled row, then ruled lists of approaches and lessons.
 * The page owns every read and the ?next= links; this only lays them out.
 */
export interface PublicPortfolioProps {
  handle: string;
  displayName: string;
  userId: string;
  avatarUrl: string | null;
  /** "Oct 2026", from profiles.created_at. */
  memberSince: string | null;
  stats: TeacherStats | null;
  journey: JourneyBody | null;
  approaches: Approach[];
  primers: Primer[];
  problems: Record<string, ProblemMeta>;
  proofs: Record<string, SolveProof>;
  artifactPath: string;
  signInHref: string;
  signupHref: string;
  shareText: string;
}

export function PublicPortfolio(p: PublicPortfolioProps) {
  const dimensions = p.stats ? reputationDimensions(p.stats) : [];
  const teaches = oftenTeaches(p.stats?.frequent_patterns ?? []);
  const hasVerified = (p.stats?.verified_solves ?? 0) > 0;
  const median = p.journey?.medianSolveSec;

  return (
    <ArtifactFrame signInHref={p.signInHref} crumb="Public profile" className="max-w-[1040px]">
      <div className="space-y-6">
        <OwnerNotice userId={p.userId} />

        <article className="rounded-lg border border-hairline-strong bg-surface shadow-lifted">
          <header className={cn(sheetPad, "space-y-4")}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <Avatar
                name={p.displayName}
                src={p.avatarUrl}
                size="xl"
                className="h-16 w-16 shrink-0 border border-hairline-strong font-display text-xl font-semibold text-text-primary"
              />
              <div className="min-w-0 flex-1">
                <h1 className="break-words font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] text-text-primary md:text-[34px] md:leading-10">
                  {p.displayName}
                </h1>
                <p className="break-words text-sm leading-5 text-text-secondary tnum">
                  @{p.handle}
                  {p.memberSince && `, member since ${p.memberSince}`}
                  {hasVerified && (
                    <>
                      . <span className="text-verified">Has LeetCode-verified solves</span>
                    </>
                  )}
                </p>
              </div>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <FollowButton userId={p.userId} username={p.handle} signInHref={p.signInHref} />
                <ShareRow
                  path={p.artifactPath}
                  artifact={{ kind: "journey", id: p.handle }}
                  text={p.shareText}
                  label="Share"
                  compact
                  className="h-11 md:h-10"
                />
              </div>
            </div>

            {p.journey && (
              <p className="max-w-[68ch] text-[15px] leading-6 text-text-primary">
                {p.journey.summary}
                {!/\bdays?\b/.test(p.journey.summary) && (
                  <span className="text-text-secondary"> Last {p.journey.window.days} days.</span>
                )}
              </p>
            )}

            {teaches.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
                <span>Often teaches:</span>
                {teaches.map((t) => (
                  <PatternChip key={t} label={t} href={`/patterns/${encodeURIComponent(t)}`} />
                ))}
              </div>
            )}
          </header>

          {p.stats && dimensions.length > 0 && <ProofDimensions dimensions={dimensions} stats={p.stats} />}

          {median != null && (
            <p className="border-t border-hairline px-4 py-3 text-sm leading-5 text-text-secondary tnum sm:px-8">
              Median solve time: <span className="font-semibold text-text-primary">{formatDuration(median)}</span> over
              the last {p.journey!.window.days} days.
            </p>
          )}

          <PublicProfileBody
            handle={p.handle}
            approaches={p.approaches}
            primers={p.primers}
            problems={p.problems}
            proofs={p.proofs}
            totalApproaches={p.stats?.approaches}
          />
        </article>

        <div className="flex justify-center">
          <PostKit
            imageHref={`/u/${encodeURIComponent(p.handle)}/opengraph-image`}
            path={p.artifactPath}
            artifact={{ kind: "journey", id: p.handle }}
            text={p.shareText}
          />
        </div>
        <VisitorCta
          href={p.signupHref}
          body="One problem a day, timed and verified. Your squad sees who solved it and how they thought about it."
        />
      </div>
    </ArtifactFrame>
  );
}

import Link from "next/link";
import { Check } from "lucide-react";
import { Pass, PassField } from "@/components/pass/Pass";
import { ArtifactFrame, MemberOnly, VisitorOnly } from "@/components/recap/ArtifactChrome";
import { Avatar } from "@/components/ui/Avatar";
import { DifficultyBadgeNew, PatternChip } from "@/components/ui/Badge";
import { PersonLink } from "@/components/ui/PersonLink";
import { ShareRow } from "@/components/ui/ShareRow";
import { PostKit } from "@/components/ui/PostKit";
import type { BattleCardPublic } from "@/lib/battleCard";
import { formatDuration } from "@/lib/format";
import { profileHref } from "@/lib/profiles/username";
import type { BattleOutcome } from "@/types/database";
import { TryProblemLink } from "./TryProblemLink";
import { gapLabel, monthYear, plural, stampTime } from "./stamp";

/**
 * A shared result (/b/[id]): a sheet with the answer on the main page and the
 * facts on the side page.
 *
 * The page owns the reads and the ?next= links; this lays out the public
 * projection only: the real duration and date, and LeetCode evidence or its
 * absence. No squad name, by design.
 */
export interface ProofViewProps {
  battleId: string;
  card: BattleCardPublic;
  outcome: BattleOutcome;
  /** Raw battle duration, shown as clock time on an unsolved battle. */
  durationSec: number | null;
  /** ended_at, or started_at while the battle runs. */
  at: string;
  questionId: string | null;
  ownerAvatar: string | null;
  signInHref: string;
  signupHref: string;
  shareText: string;
}

const LINK = "font-semibold text-pattern underline-offset-[3px] hover:underline";

export function ProofView({
  battleId,
  card,
  outcome,
  durationSec,
  at,
  questionId,
  ownerAvatar,
  signInHref,
  signupHref,
  shareText,
}: ProofViewProps) {
  const solved = outcome === "solved";
  const verified = solved && card.evidence === "leetcode";
  const owner = card.ownerUsername;
  const who = owner ? `@${owner}` : "Someone";
  const artifactPath = `/b/${battleId}`;
  const { attempts, revisits, challengesSent, friendsCompleted } = card.stats;

  const time = formatDuration(solved ? card.solvedSec : durationSec);
  const prev = formatDuration(card.previousBestSec);
  const day = monthYear(at) ? `${new Date(at).getUTCDate()} ${monthYear(at)}` : null;
  const verb = solved ? "solved" : outcome === "in_progress" ? "is solving" : "didn't finish";

  const record = !solved
    ? null
    : !time
      ? "No timer on this one."
      : card.isPersonalRecord && card.previousBestSec != null && card.solvedSec != null
        ? `A personal best, ${gapLabel(card.previousBestSec - card.solvedSec)} faster than ${prev}.`
        : card.isPersonalRecord
          ? "A personal best."
          : prev
            ? `Their best before this was ${prev}.`
            : "Their first timed solve of it.";

  const evidence = !solved
    ? outcome === "in_progress"
      ? "The timer is still running."
      : "The timer was stopped without a solve."
    : verified
      ? "LeetCode confirmed this: it matches an accepted submission."
      : "Self-reported: LeetCode has not confirmed it.";

  const body = (
    <>
      <h1 className="break-words font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] md:text-[34px] md:leading-10">
        {owner ? (
          <Link href={profileHref(owner)} className="text-pattern underline-offset-4 hover:underline">
            @{owner}
          </Link>
        ) : (
          "Someone"
        )}{" "}
        {verb} {card.title}
      </h1>
      <p className="mt-2 text-[15px] leading-6 text-text-secondary">
        Try the same question and see how your time compares.
      </p>

      {time ? (
        <p className="mt-6 font-display text-[56px] font-semibold leading-none tnum">{time}</p>
      ) : (
        <p className="mt-6 font-display text-[32px] font-semibold leading-none">
          {solved ? "Solved" : "Not solved"}
        </p>
      )}
      {record && <p className="mt-2 text-[15px] leading-6 tnum">{record}</p>}
      <p className="mt-2 flex items-start gap-2 text-sm leading-5 text-text-secondary">
        {verified && <Check className="mt-0.5 h-4 w-4 shrink-0 text-verified" strokeWidth={2} aria-hidden />}
        {evidence}
      </p>

      <div className="mt-6 flex flex-col items-stretch gap-x-5 gap-y-2 sm:flex-row sm:items-center">
        <TryProblemLink slug={card.problemSlug} signupHref={signupHref} />
        <a
          href={`https://leetcode.com/problems/${card.problemSlug}/`}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-[44px] items-center justify-center text-[15px] ${LINK}`}
        >
          See it on LeetCode
        </a>
      </div>
    </>
  );

  const stub = (
    <>
      <div className="flex min-w-0 items-center gap-3">
        <PersonLink username={owner} picture>
          <Avatar name={owner ?? "Mahayuddh"} src={ownerAvatar} size="lg" />
        </PersonLink>
        <PassField label="Solver">
          <PersonLink username={owner} className="-outline-offset-2">
            {who}
          </PersonLink>
        </PassField>
      </div>
      {(card.difficulty || card.pattern || questionId) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-hairline pt-3 text-sm text-text-secondary tnum">
          {card.difficulty && <DifficultyBadgeNew difficulty={card.difficulty} />}
          {card.pattern && <PatternChip label={card.pattern} />}
          {questionId && <span>Number {questionId}</span>}
        </div>
      )}
      {day && (
        <PassField label="When" className="border-t border-hairline pt-3">
          {day}
          {stampTime(at) ? `, ${stampTime(at)} UTC` : ""}
        </PassField>
      )}
      <p className="border-t border-hairline pt-3 text-sm leading-5 text-text-secondary tnum">
        {plural(attempts, "attempt")}, {plural(revisits, "revisit")}, {plural(challengesSent, "challenge")} sent
        {friendsCompleted > 0 && `, ${friendsCompleted} answered`}
      </p>
      {card.sharedApproachId && (
        <Link href={`/a/${card.sharedApproachId}`} className={`inline-flex min-h-[44px] items-center border-t border-hairline text-[15px] ${LINK}`}>
          Read {owner ? `@${owner}'s` : "the"} approach
        </Link>
      )}
    </>
  );

  return (
    <ArtifactFrame signInHref={signInHref} className="max-w-[1040px]">
      <MemberOnly>
        <Link href="/home" className={`mb-2 inline-flex min-h-[44px] items-center text-sm ${LINK}`}>
          Back to Home
        </Link>
      </MemberOnly>

      <Pass body={body} stub={stub} stubClassName="justify-start md:basis-[300px]" />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ShareRow
          path={artifactPath}
          artifact={{ kind: "battle", id: battleId }}
          text={shareText}
          label="Share this result"
          compact
          className="h-11 px-4 text-sm"
        />
        <PostKit
          imageHref={`/b/${battleId}/opengraph-image`}
          path={artifactPath}
          artifact={{ kind: "battle", id: battleId }}
          text={shareText}
        />
      </div>

      <VisitorOnly>
        <p className="mt-8 border-t border-hairline pt-4 text-[15px] leading-6 text-text-secondary">
          Mahayuddh is where small squads practise coding questions together.{" "}
          <Link href={signupHref} className={`inline-flex min-h-[44px] items-center ${LINK}`}>
            Start your squad
          </Link>
        </p>
      </VisitorOnly>
    </ArtifactFrame>
  );
}

"use client";

import React, { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { CopyFailed } from "@/components/ui/CopyFailed";
import { ShareRow } from "@/components/ui/ShareRow";
import { getOrCreateMyReferralLink, getMyReferralLinks, type ReferralLink } from "@/lib/data/referrals";
import { dataErrorMessage } from "@/lib/data/errors";
import { InviteLinkSkeleton } from "@/components/skeletons/SquadSkeleton";
import { useCachedQuery } from "@/lib/cache/query";

const NO_LINKS: ReferralLink[] = [];

/**
 * Your own link into a squad. It loads ahead of the tap, because some browsers
 * only let a page copy straight after one.
 */
export function useInviteLink(squadId: string | null) {
  /** False after a copy the browser refused. */
  const [copied, setCopied] = useState<boolean | null>(null);
  const query = useCachedQuery(
    squadId ? ["my-referral-links", squadId] : null,
    async () => {
      const [mine, all] = await Promise.all([
        getOrCreateMyReferralLink(squadId as string),
        getMyReferralLinks(),
      ]);
      return { mine, all };
    }
  );
  const link = query.data?.mine ?? null;

  const copy = async () => {
    if (!link) return;
    const ok = await copyText(`${window.location.origin}${link.path}`);
    setCopied(ok);
    if (!ok) return;
    setTimeout(() => setCopied(null), 2000);
    // Loop D's outbound signal. Opens and joins are counted server-side; this
    // is the one event the member is responsible for.
    track("invite_link_copied", { squad_id: squadId });
  };

  return { query, link, copied, copy };
}

/**
 * Loop D — your invite link (§56, §40, §57).
 *
 * A squad's `invite_code` is one shared capability. Copying just that into a
 * chat works, but it answers "who sent this?" with nobody — so whoever sent it
 * cannot tell whether their invite did anything, which is the whole reason to
 * invite people.
 *
 * So the link carries a referral token as well. It grants nothing: the code
 * beside it is what authorises the join. The token only records who to thank,
 * which is also why "opens" is shown next to "joins" — a member whose link got
 * twelve opens and no joins has been told to look at their pitch, not at their
 * link.
 */
export function InviteLink({ squadId, squadName }: { squadId: string; squadName: string }) {
  const [busy, setBusy] = useState(false);
  const { query, link, copied, copy } = useInviteLink(squadId);
  const all = query.data?.all ?? NO_LINKS;
  const error =
    query.error && !query.data
      ? dataErrorMessage(query.error, "Couldn't get an invite link.")
      : null;

  if (query.isLoading) return <InviteLinkSkeleton />;

  if (error) {
    return (
      <div role="alert" className="flex items-center justify-between gap-3">
        <p className="text-sm leading-5 text-text-secondary">{error}</p>
        <Button variant="secondary" className="min-h-[44px] shrink-0" onClick={() => void query.refresh()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!link) {
    return (
      <Button
        className="min-h-[44px] w-full"
        onClick={async () => {
          setBusy(true);
          await query.refresh();
          setBusy(false);
        }}
        disabled={busy}
      >
        {busy ? "Getting your link…" : "Get my invite link"}
      </Button>
    );
  }

  const totals = all.reduce(
    (acc, l) => ({ opens: acc.opens + l.opens, joins: acc.joins + l.joins }),
    { opens: 0, joins: 0 }
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button className="min-h-[44px] flex-1" onClick={() => void copy()}>
          {copied ? "Copied" : "Copy invite link"}
        </Button>
        {/* §40: the same distribution targets as every other artifact, because
            a squad invite is shared into the same WhatsApp/Discord groups. */}
        <ShareRow
          compact
          path={link.path}
          artifact={{ kind: "squad", id: squadId }}
          text={`Join my squad "${squadName}" on Mahayuddh. We solve the same questions and compare how we did it.`}
          label="Share"
        />
      </div>
      {copied === false && <CopyFailed url={`${window.location.origin}${link.path}`} />}

      {/* Opens next to joins, because the gap between them is the useful part. */}
      <p className="text-sm leading-5 text-text-secondary tnum">
        Your links: {totals.opens} opened, {totals.joins} joined.
      </p>
      {totals.joins === 0 && totals.opens > 0 && (
        <p className="text-sm leading-5 text-text-secondary">
          {totals.opens === 1 ? "Someone opened" : "People opened"} your link but nobody joined yet. The link is
          fine. Try naming the squad.
        </p>
      )}

      {all.length > 1 && (
        <ul className="divide-y divide-hairline border-y border-hairline text-[13px] leading-[18px] text-text-secondary tnum">
          {all.map((l) => (
            <li key={l.squad_id} className="flex items-center justify-between gap-3 py-2">
              <span className="truncate">{l.squad_name}</span>
              <span className="shrink-0">
                {l.opens} opened, {l.joins} joined
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

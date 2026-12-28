"use client";

import { profileHref } from "@/lib/profiles/username";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Copy, Check } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { safeNext } from "@/lib/safeNext";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { ErrorScreen } from "@/components/errors/ErrorScreen";
import { Avatar } from "@/components/ui/Avatar";
import { PersonLink } from "@/components/ui/PersonLink";
import { ruled, SheetHeading } from "@/components/ui/Paper";
import {
  INVITE_MAIN,
  INVITE_SHEET,
  INVITE_SIDE,
  InviteCardSkeleton,
  JoinFrame,
} from "@/components/skeletons/SquadJoinSkeleton";
import { getMySquads, joinSquad, switchActiveSquad } from "@/lib/data/squads";
import { DataError, dataErrorMessage } from "@/lib/data/errors";
import { track } from "@/lib/analytics";
import { useCachedQuery, useInvalidate } from "@/lib/cache/query";

interface Preview {
  squad: { id: string; name: string; description: string | null; created_at?: string };
  member_count: number;
  sample_members: { profile: { username: string; avatar_url: string | null } }[];
  /** Who sent the link, when it was a personal referral. Null for a bare code. */
  invited_by: string | null;
}

/** Mirrors the cap /api/squads/join enforces, so a full squad says so up front. */
const SQUAD_CAP = 30;

const MEMBERSHIP_LINES = [
  "A new question every day, picked for the squad.",
  "See who solved it, how fast, and how they thought about it.",
  "Friendly one-on-one challenges, with nothing at stake.",
];

export default function SquadJoinPage() {
  const params = useParams<{ code: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const code = (params.code || "").toUpperCase();
  // The referral token identifies who sent the link. It survives signup: this
  // is the difference between "you joined a squad" and "Priya brought you here".
  const ref = search.get("ref") ?? "";
  const userId = user?.id ?? null;
  const invalidate = useInvalidate();

  const previewQuery = useCachedQuery(
    code ? ["squad-preview", code, ref] : null,
    async () => {
      const res = await fetch(`/api/squads/preview/${code}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`);
      // No such squad is an answer. Anything else that failed is worth another try.
      if (res.status === 404 || res.status === 400) return null;
      if (!res.ok) throw new DataError("squad-preview", "Couldn't load this invite. Try again.");
      return (await res.json()) as Preview;
    }
  );

  const mySquadsQuery = useCachedQuery(
    userId ? ["my-squads"] : null,
    () => getMySquads(userId as string, profile?.active_squad_id ?? null)
  );

  const preview = previewQuery.data ?? null;
  const previewSquadId = preview?.squad.id ?? null;
  const alreadyMember = Boolean(
    user &&
    previewSquadId &&
    mySquadsQuery.data?.squads.some((s) => s.id === previewSquadId)
  );

  const [actionError, setActionError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    track("invite_opened", { invite_code: code, referred: Boolean(ref) });
  }, [code, ref]);


  const handleJoin = async () => {
    if (!user) {
      // Same-origin continuation: after signup the user returns to this invite.
      const target = ref
        ? `/squad/join/${code}?ref=${encodeURIComponent(ref)}`
        : `/squad/join/${code}`;
      router.push(`/login?next=${encodeURIComponent(target)}`);
      return;
    }
    setJoining(true);
    setActionError(null);
    try {
      const joined = await joinSquad(code, ref || null);
      await invalidate("my-squads", "squad-detail", "home-squad", "active-squad-members");
      await refreshProfile();
      router.push("/squad");
      track("referral_join_completed", { squad_id: joined?.squad.id, referred: Boolean(ref) });
      track("squad_joined", { via: "invite", squad_id: joined?.squad.id, referred: Boolean(ref) });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Couldn't join. Try again.");
    } finally {
      setJoining(false);
    }
  };

  // Already a member: make this the active squad (so /squad shows it), then go.
  const handleOpen = async () => {
    if (!preview) return;
    setJoining(true);
    setActionError(null);
    try {
      if (profile?.active_squad_id !== preview.squad.id) {
        await switchActiveSquad(preview.squad.id);
        await invalidate("my-squads", "squad-detail", "home-squad", "active-squad-members");
        await refreshProfile();
      }
      router.push("/squad");
    } catch (err) {
      setActionError(dataErrorMessage(err, "Couldn't open this squad. Try again."));
    } finally {
      setJoining(false);
    }
  };

  const handleCopy = async () => {
    if (await copyText(code)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Deep-continue (Wave D): the header sign-in carries ?next=<invite> through
  // safeNext — and keeps ?ref= inside that target, so the referral survives
  // auth instead of being dropped at the login form.
  const inviteTarget =
    safeNext(ref ? `/squad/join/${code}?ref=${encodeURIComponent(ref)}` : `/squad/join/${code}`) ??
    "/home";

  // /welcome is for people who are new here; it sends anyone signed in to Home.
  const startSquadHref = user ? "/squad" : "/welcome";
  const full = preview != null && !alreadyMember && preview.member_count >= SQUAD_CAP;
  const createdAt = preview?.squad.created_at ? new Date(preview.squad.created_at) : null;
  const since =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? `${createdAt.toLocaleDateString("en-US", { month: "short" })} ${createdAt.getFullYear()}`
      : null;
  const extraMembers = preview ? Math.max(0, preview.member_count - preview.sample_members.length) : 0;

  // Hold the skeleton until auth resolves too: the join button, the
  // already-a-member branch and the page chrome all depend on who is looking.
  const pending = previewQuery.isLoading || (Boolean(user) && mySquadsQuery.isLoading) || authLoading;

  const card = pending ? (
    <InviteCardSkeleton />
  ) : previewQuery.error && !preview ? (
    <ErrorScreen
      variant="inline"
      title="Couldn't load this invite"
      body="The invite itself may be fine. Check your connection and try again."
      actions={[
        { label: "Try again", onClick: () => void previewQuery.refresh().catch(() => {}), primary: true },
        { label: "Go to Home", href: "/home" },
      ]}
    />
  ) : !preview ? (
    <ErrorScreen
      variant="inline"
      code="404"
      title="That invite code isn't valid or has expired"
      body="Check the code with the person who sent it, or start your own squad."
      actions={[
        { label: "Start your own squad", href: startSquadHref, primary: true },
        { label: "Go to Home", href: "/home" },
      ]}
    />
  ) : (
    <div className={INVITE_SHEET}>
      <div className={INVITE_MAIN}>
        <h1 className="break-words font-display text-[28px] font-semibold leading-[34px] tracking-[-0.015em] md:text-[34px] md:leading-10">
          {preview.invited_by ? (
            <>
              <Link
                href={profileHref(preview.invited_by)}
                className="text-pattern underline-offset-4 hover:underline"
              >
                @{preview.invited_by}
              </Link>{" "}
              invited you to {preview.squad.name}
            </>
          ) : (
            <>You&apos;re invited to {preview.squad.name}</>
          )}
        </h1>
        <p className="mt-3 max-w-[520px] break-words text-[15px] leading-6 text-text-secondary">
          A squad is a small group that practises coding questions together on Mahayuddh.
          {preview.squad.description ? ` About this one: ${preview.squad.description}` : ""}
        </p>

        <div className="mt-6 flex flex-col items-start gap-3">
          {actionError && (
            <p role="alert" className="text-sm text-error">
              {actionError}
            </p>
          )}
          {alreadyMember ? (
            <p className="text-[15px] font-semibold">You&apos;re already in this squad.</p>
          ) : full ? (
            <p className="text-[15px] font-semibold text-error">This squad is full ({SQUAD_CAP} members at most).</p>
          ) : null}
          <Button
            size="lg"
            className="w-full sm:w-auto sm:min-w-48"
            loading={joining}
            onClick={alreadyMember ? handleOpen : full ? () => router.push(startSquadHref) : handleJoin}
          >
            {alreadyMember
              ? "Open squad"
              : full
                ? "Start your own squad"
                : user || preview.invited_by
                  ? "Join this squad"
                  : "Create an account to join"}
          </Button>
        </div>

        <ul aria-label="What you get in a squad" className={`${ruled} mt-8 text-[15px] leading-6`}>
          {MEMBERSHIP_LINES.map((line) => (
            <li key={line} className="py-3">
              {line}
            </li>
          ))}
        </ul>
      </div>

      <div className={INVITE_SIDE}>
        <SheetHeading
          id="invite-members"
          title="Who's in it"
          note={`${preview.member_count} ${preview.member_count === 1 ? "member" : "members"}${since ? `, together since ${since}` : ""}`}
        />
        <ul aria-labelledby="invite-members" className={`${ruled} mt-3`}>
          {preview.sample_members.map((m, i) => (
            <li key={`${m.profile.username}-${i}`} className="flex min-w-0 items-center gap-3 py-3">
              <PersonLink username={m.profile.username} className="-my-1.5 flex min-h-[44px] min-w-0 items-center gap-3 text-[15px] font-semibold">
                <Avatar name={m.profile.username} src={m.profile.avatar_url} />
                <span className="truncate">{m.profile.username}</span>
              </PersonLink>
              {m.profile.username === preview.invited_by && (
                <span className="ml-auto shrink-0 bg-primary-tint px-1 text-sm">invited you</span>
              )}
            </li>
          ))}
          {extraMembers > 0 && <li className="py-3 text-sm text-text-secondary tnum">and {extraMembers} more</li>}
        </ul>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3">
          <p className="text-sm text-text-secondary">
            Invite code <code className="font-semibold text-text-primary tnum">{code}</code>
          </p>
          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label="Copy invite code"
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 text-sm font-semibold text-pattern underline-offset-[3px] hover:underline"
          >
            {copied ? (
              <Check className="h-4 w-4 text-verified" strokeWidth={1.5} aria-hidden />
            ) : (
              <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden />
            )}
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <JoinFrame
      aside={
        <Link
          href={`/login?next=${encodeURIComponent(inviteTarget)}`}
          className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-pattern underline-offset-[3px] hover:underline"
        >
          Sign in
        </Link>
      }
    >
      {card}
    </JoinFrame>
  );
}

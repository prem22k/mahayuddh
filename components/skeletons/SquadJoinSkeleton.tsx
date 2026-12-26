"use client";

import Link from "next/link";
import { Skeleton } from "@/components/ui/States";
import { useAuth } from "@/components/providers/AuthProvider";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";
import { LogoMark } from "@/components/landing/Brand";

/**
 * Chrome around the invite, shared by the page and its loading state. Signed in,
 * the app shell already draws it; signed out there is no shell, so the page
 * brings its own brand bar.
 */
export function JoinFrame({ aside, children }: { aside?: React.ReactNode; children: React.ReactNode }) {
  const { user } = useAuth();
  if (user) return <div className="mx-auto w-full max-w-[1040px] pb-8 pt-2 md:pt-6">{children}</div>;

  return (
    <div className="min-h-screen bg-canvas px-4 pb-12 text-text-primary">
      <header className="mx-auto flex min-h-16 w-full max-w-[1040px] items-center justify-between gap-3">
        <Link href="/welcome" className="group/mark flex min-h-[44px] items-center gap-2">
          <LogoMark className="h-[22px] w-[22px]" />
          <span className="font-display text-base font-[650] tracking-[-0.02em]">Mahayuddh</span>
        </Link>
        {aside}
      </header>
      <main className="mx-auto w-full max-w-[1040px] pt-2 md:pt-6">{children}</main>
    </div>
  );
}

/** The invite sheet: the invitation on the main page, who is in the squad on the side page. */
export const INVITE_SHEET =
  "grid overflow-hidden rounded-lg border border-hairline-strong bg-surface shadow-lifted md:grid-cols-[minmax(0,1fr)_340px]";
export const INVITE_MAIN = "min-w-0 px-4 py-6 sm:px-8 md:py-10";
export const INVITE_SIDE = "min-w-0 border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 md:border-l md:border-t-0 md:py-10";

export function InviteCardSkeleton() {
  return (
    <div className={INVITE_SHEET}>
      <LoadingStatus label="Loading invite" />
      <div aria-hidden className={INVITE_MAIN}>
        <SkeletonLine className="h-[34px]" bar="h-7" width="w-4/5" />
        <SkeletonLine className="mt-3 h-6" bar="h-3.5" width="w-64 max-w-full" />
        <Skeleton className="mt-6 h-12 w-full rounded-md sm:w-48" />
        <div className="mt-8 divide-y divide-hairline border-y border-hairline">
          <Repeat count={3}>
            {(i) => <SkeletonLine key={i} className="h-12" bar="h-3" width={["w-64", "w-4/5", "w-56"][i]} />}
          </Repeat>
        </div>
      </div>
      <div aria-hidden className={INVITE_SIDE}>
        <SkeletonLine className="h-7" bar="h-5" width="w-32" />
        <div className="mt-3 divide-y divide-hairline border-y border-hairline">
          <Repeat count={4}>
            {(i) => (
              <div key={i} className="flex items-center gap-3 py-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <SkeletonLine className="h-5" bar="h-3" width="w-28" />
              </div>
            )}
          </Repeat>
        </div>
      </div>
    </div>
  );
}

/** The whole route (app/squad/join/[code]/loading.tsx). */
export function SquadJoinSkeleton() {
  return (
    <JoinFrame>
      <InviteCardSkeleton />
    </JoinFrame>
  );
}

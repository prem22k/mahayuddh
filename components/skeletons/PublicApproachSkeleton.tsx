"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { safeNext } from "@/lib/safeNext";
import { LoadingStatus, SkeletonLine } from "./parts";
import { ApproachSheetSkeleton } from "./ApproachSkeleton";
import { LogoMark } from "@/components/landing/Brand";

/**
 * Public approach (/a/[id]) while the server reads it. The page brings its
 * own header and reading column whether or not anyone is signed in, so the
 * header here is the real one (same ?next= links).
 */
export function PublicApproachSkeleton() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const nextParam = encodeURIComponent(safeNext(`/a/${id}`) ?? "/home");

  return (
    <div className="min-h-screen bg-canvas text-text-primary">
      <header className="mx-auto flex h-14 w-full max-w-[760px] items-center justify-between px-4">
        <Link href="/welcome" className="flex items-center gap-2 font-brand text-lg font-semibold tracking-tight">
          <LogoMark className="h-5 w-5" />
          Mahayuddh
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={`/login?next=${nextParam}`}
            className="inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-text-secondary hover:bg-surface-raised hover:text-text-primary"
          >
            Sign in
          </Link>
          <Link
            href={`/login?mode=signup&next=${nextParam}`}
            className="inline-flex min-h-[44px] items-center rounded-md bg-surface-overlay px-4 text-sm font-medium text-text-primary hover:bg-surface-raised"
          >
            Start your squad
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 pb-16 pt-6">
        <LoadingStatus label="Loading approach" />
        <SkeletonLine className="min-h-[44px]" bar="h-3" width="w-72 max-w-full" />

        <ApproachSheetSkeleton />
      </main>
    </div>
  );
}

"use client";

import { Skeleton } from "@/components/ui/States";
import { ruled, sheetCls } from "@/components/ui/Paper";
import { useAuth } from "@/components/providers/AuthProvider";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/** One post row: avatar, the sentence, the time, then an action. */
function FeedRowSkeleton({ i }: { i: number }) {
  return (
    <div className="flex gap-3 px-4 py-4 sm:px-8">
      <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1">
        <SkeletonLine className="h-6" bar="h-3.5" width={i % 2 ? "w-1/2" : "w-4/5"} />
        <SkeletonLine className="h-5" bar="h-2.5" width="w-32" />
        <SkeletonLine className="h-9" bar="h-3" width="w-24" />
      </div>
    </div>
  );
}

/** The feed list while it loads (the page's own loading branch). */
export function FeedListSkeleton() {
  return (
    <div className="divide-y divide-hairline" aria-hidden>
      <Repeat count={4}>{(i) => <FeedRowSkeleton key={i} i={i} />}</Repeat>
    </div>
  );
}

/** The whole /feed route (app/feed/loading.tsx). */
export function FeedSkeleton() {
  const { profile } = useAuth();
  const hasSquad = !!profile?.active_squad_id;
  return (
    <div className="mx-auto w-full max-w-[1040px]">
      <LoadingStatus label="Loading feed" />
      <div className="flex items-end gap-1 md:gap-1.5 md:pl-6" aria-hidden>
        <Repeat count={4}>{(i) => <Skeleton key={i} className="h-[52px] flex-1 rounded-b-none rounded-t-lg md:w-28 md:flex-none" />}</Repeat>
      </div>
      <div className={`${sheetCls} ${hasSquad ? "lg:grid lg:grid-cols-[minmax(0,1fr)_300px]" : ""}`}>
        <div className="min-w-0">
          <div className="flex items-center gap-3 px-4 py-4 sm:px-8" aria-hidden>
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
            <Skeleton className="h-11 flex-1 rounded-md" />
          </div>
          <div className="border-t border-hairline-strong">
            <FeedListSkeleton />
          </div>
        </div>
        {hasSquad && (
          <div className="border-t border-hairline-strong bg-surface-raised px-4 py-6 sm:px-8 lg:border-l lg:border-t-0 lg:px-6 lg:py-8" aria-hidden>
            <SkeletonLine className="h-7" bar="h-4" width="w-3/4" />
            <div className={`mt-3 ${ruled}`}>
              <Repeat count={4}>
                {(i) => (
                  <div key={i} className="flex items-center justify-between gap-3 py-2.5">
                    <SkeletonLine className="h-6" width="w-20" />
                    <SkeletonLine className="h-6" width="w-8" />
                  </div>
                )}
              </Repeat>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

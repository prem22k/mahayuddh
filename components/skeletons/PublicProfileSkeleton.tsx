"use client";

import { Skeleton } from "@/components/ui/States";
import { sheetPad } from "@/components/ui/Paper";
import { ArtifactFrame } from "@/components/recap/ArtifactChrome";
import { cn } from "@/lib/utils";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/**
 * Public profile (/u/[username]) while the server reads it: the same sheet as
 * PublicPortfolio, with who, the five numbers and a ruled list.
 */
export function PublicProfileSkeleton() {
  return (
    <ArtifactFrame signInHref="/login" crumb="Public profile" className="max-w-[1040px]">
      <LoadingStatus label="Loading profile" />
      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted" aria-hidden>
        <div className={cn(sheetPad, "space-y-4")}>
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <SkeletonLine className="h-10" bar="h-7" width="w-56 max-w-full" />
              <SkeletonLine className="h-5" bar="h-3" width="w-48 max-w-full" />
            </div>
          </div>
          <SkeletonLine className="h-6" bar="h-3" width="w-2/3" />
        </div>
        <div className="border-t border-hairline-strong px-4 py-5 sm:px-8">
          <SkeletonLine className="h-7" bar="h-4" width="w-40" />
          <div className="mt-3 grid divide-y divide-hairline border-y border-hairline lg:grid-cols-5 lg:divide-x lg:divide-y-0">
            <Repeat count={5}>
              {(i) => (
                <div key={i} className="py-3 lg:px-3 lg:first:pl-0">
                  <SkeletonLine className="h-8" bar="h-5" width="w-10" />
                  <SkeletonLine className="h-5" bar="h-3" width="w-24" />
                  <SkeletonLine className="h-5" bar="h-2.5" width="w-32 max-w-full" />
                </div>
              )}
            </Repeat>
          </div>
        </div>
        <div className="border-t border-hairline-strong px-4 py-5 sm:px-8">
          <SkeletonLine className="h-7" bar="h-4" width="w-32" />
          <div className="mt-3 divide-y divide-hairline border-y border-hairline">
            <Repeat count={3}>
              {(i) => (
                <div key={i} className="py-3.5">
                  <SkeletonLine className="h-6" bar="h-3.5" width="w-48 max-w-full" />
                  <SkeletonLine className="h-5" bar="h-3" width="w-4/5" />
                </div>
              )}
            </Repeat>
          </div>
        </div>
      </div>
    </ArtifactFrame>
  );
}

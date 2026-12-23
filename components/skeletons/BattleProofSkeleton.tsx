"use client";

import { Skeleton } from "@/components/ui/States";
import { ArtifactFrame } from "@/components/recap/ArtifactChrome";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/**
 * A shared result (/b/[id]) while the server reads it: ProofView's sheet and
 * side page. Shown by app/b/[id]/loading.tsx.
 */
export function BattleProofSkeleton() {
  return (
    <ArtifactFrame signInHref="/login" className="max-w-[1040px]">
      <LoadingStatus label="Loading result" />
      <div className="pass" aria-hidden>
        <div className="pass-body">
          <SkeletonLine className="h-[34px] md:h-10" bar="h-7" width="w-4/5" />
          <SkeletonLine className="mt-2 h-6" bar="h-3.5" width="w-72 max-w-full" />
          <Skeleton className="mt-6 h-14 w-44 rounded-md" />
          <SkeletonLine className="mt-3 h-6" bar="h-3" width="w-56" />
          <Skeleton className="mt-6 h-12 w-full rounded-md sm:w-48" />
        </div>
        <div className="pass-stub justify-start md:basis-[300px]">
          <div className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <SkeletonLine className="h-5" bar="h-3" width="w-28" />
          </div>
          <Repeat count={3}>
            {(i) => (
              <div key={i} className="border-t border-hairline pt-3">
                <SkeletonLine className="h-5" bar="h-3" width="w-40" />
              </div>
            )}
          </Repeat>
        </div>
      </div>
      <Skeleton className="mt-4 h-11 w-64 max-w-full rounded-md" />
    </ArtifactFrame>
  );
}

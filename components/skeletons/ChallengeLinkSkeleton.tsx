"use client";

import { Skeleton } from "@/components/ui/States";
import { ArtifactFrame } from "@/components/recap/ArtifactChrome";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/** /c/[id] while the challenge loads: the same sheet and side page. */
export function ChallengeLinkSkeleton() {
  return (
    <ArtifactFrame signInHref="/login" className="max-w-[1040px]">
      <LoadingStatus label="Loading challenge" />
      <div className="pass md:mt-2" aria-hidden>
        <div className="pass-body">
          <SkeletonLine className="h-[34px] md:h-10" bar="h-7" width="w-4/5" />
          <SkeletonLine className="mt-1 h-5" bar="h-3" width="w-48" />
          <Skeleton className="mt-6 h-20 w-full rounded-md" />
          <Skeleton className="mt-6 h-16 w-40 rounded-md" />
          <Skeleton className="mt-6 h-12 w-full rounded-md sm:w-48" />
        </div>
        <div className="pass-stub md:w-[220px] md:flex-none md:justify-start">
          <Repeat count={4}>{(i) => <SkeletonLine key={i} className="h-10" bar="h-3" width="w-24" />}</Repeat>
        </div>
      </div>
    </ArtifactFrame>
  );
}

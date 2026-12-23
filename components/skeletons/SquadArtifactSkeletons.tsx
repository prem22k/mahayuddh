"use client";

import { ArtifactFrame } from "@/components/recap/ArtifactChrome";
import { sheetCls } from "@/components/ui/Paper";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/**
 * The public squad reports (weekly recap, season) while the server reads them.
 * Both pages are server components, so these are what their loading.tsx shows,
 * inside the real ArtifactFrame.
 */
function ReportSkeleton({ label }: { label: string }) {
  return (
    <ArtifactFrame signInHref="/login" className="max-w-[760px]">
      <LoadingStatus label={label} />
      <div className={sheetCls} aria-hidden>
        <div className="px-4 py-6 sm:px-8 md:py-8">
          <SkeletonLine className="h-[34px] md:h-10" bar="h-7" width="w-4/5" />
          <SkeletonLine className="mt-3 h-7" bar="h-4" width="w-3/4" />
          <SkeletonLine className="mt-2 h-5" bar="h-3" width="w-1/2" />
          <div className="mt-6 grid grid-cols-3 gap-x-4 border-y border-hairline-strong sm:grid-cols-5">
            <Repeat count={5}>
              {(i) => (
                <div key={i} className="py-3">
                  <SkeletonLine className="h-9" bar="h-6" width="w-10" />
                  <SkeletonLine className="h-5" bar="h-3" width="w-16" />
                </div>
              )}
            </Repeat>
          </div>
        </div>
        <div className="border-t border-hairline-strong px-4 py-6 sm:px-8">
          <SkeletonLine className="h-7" bar="h-5" width="w-40" />
          <div className="mt-3 divide-y divide-hairline border-y border-hairline">
            <Repeat count={3}>
              {(i) => (
                <div key={i} className="py-3">
                  <SkeletonLine className="h-6" bar="h-3.5" width="w-2/3" />
                </div>
              )}
            </Repeat>
          </div>
        </div>
      </div>
    </ArtifactFrame>
  );
}

/** /squad/[id]/recaps/[recapId] */
export function RecapDetailSkeleton() {
  return <ReportSkeleton label="Loading recap" />;
}

/** /squad/[id]/seasons/[seasonId] */
export function SeasonResultSkeleton() {
  return <ReportSkeleton label="Loading season" />;
}

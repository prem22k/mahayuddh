import { Skeleton } from "@/components/ui/States";
import { ruled, sheetPad } from "@/components/ui/Paper";
import { LoadingStatus, Repeat, SkeletonLine } from "./parts";

/**
 * Squad wall (/squad/[id]/wall) while the milestones load: back link, heading,
 * then one sheet with a count strip and a month of ruled rows.
 */
export function SquadWallSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
      <LoadingStatus label="Loading the wall" />
      <div aria-hidden>
        <SkeletonLine className="h-11 md:h-5" bar="h-3" width="w-24" />
        <SkeletonLine className="mt-1 h-[34px] md:h-10" bar="h-7" width="w-64 max-w-full" />
      </div>
      <div className="rounded-lg border border-hairline-strong bg-surface shadow-lifted" aria-hidden>
        <div className="border-b border-hairline-strong px-4 py-4 sm:px-8">
          <SkeletonLine className="h-6" bar="h-3" width="w-72 max-w-full" />
        </div>
        <div className={sheetPad}>
          <SkeletonLine className="mb-3 h-7" bar="h-4" width="w-28" />
          <div className={ruled}>
            <Repeat count={4}>
              {(i) => (
                <div key={i} className="flex gap-4 py-3.5">
                  <Skeleton className="mt-1 h-3 w-14 shrink-0 rounded-xs" />
                  <div className="min-w-0 flex-1">
                    <SkeletonLine className="h-6" bar="h-3" width="w-1/2" />
                    <SkeletonLine className="h-5" bar="h-2.5" width="w-2/3" />
                  </div>
                </div>
              )}
            </Repeat>
          </div>
        </div>
      </div>
    </div>
  );
}
